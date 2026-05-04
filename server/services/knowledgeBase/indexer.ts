import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { OpenAIEmbeddings } from '@langchain/openai';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { db, schema } from '~~/db';
import { eq } from 'drizzle-orm';
import { decrypt } from '../../utils/encryption';

export class KBIndexer {
  private documentId: string;
  private tenantId: string;

  constructor(documentId: string, tenantId: string) {
    this.documentId = documentId;
    this.tenantId = tenantId;
  }

  async index() {
    console.log(`Starting indexing for document: ${this.documentId}`);
    try {
      // 1. Update status to indexing
      await db.update(schema.knowledgeBaseDocuments)
        .set({ status: 'indexing' })
        .where(eq(schema.knowledgeBaseDocuments.id, this.documentId));

      // 2. Fetch document
      const [doc] = await db.select()
        .from(schema.knowledgeBaseDocuments)
        .where(eq(schema.knowledgeBaseDocuments.id, this.documentId))
        .limit(1);

      if (!doc) {
        throw new Error(`Document ${this.documentId} not found`);
      }

      let text = '';

      // 3. Handle different source types
      if (doc.sourceType === 'url' && doc.sourceUrl) {
        console.log(`Scraping URL: ${doc.sourceUrl}`);
        const response = await fetch(doc.sourceUrl);
        const html = await response.text();
        const cheerio = await import('cheerio');
        const $ = cheerio.load(html);
        
        // Remove scripts, styles, nav, footer
        $('script, style, nav, footer, header').remove();
        text = $('body').text().replace(/\s+/g, ' ').trim();
        
        // Update document with scraped content
        await db.update(schema.knowledgeBaseDocuments)
          .set({ rawContent: text })
          .where(eq(schema.knowledgeBaseDocuments.id, this.documentId));
      } else {
        text = doc.rawContent;
      }

      if (!text) {
        throw new Error('No content found to index');
      }

      // 4. Fetch API Key and Provider for the document (via Category -> Agent)
      const [catKb] = await db.select()
        .from(schema.categoryKnowledgeBase)
        .where(eq(schema.categoryKnowledgeBase.documentId, this.documentId))
        .limit(1);

      if (!catKb) {
        throw new Error('Document is not associated with any category');
      }

      const [category] = await db.select()
        .from(schema.categories)
        .where(eq(schema.categories.id, catKb.categoryId))
        .limit(1);

      if (!category || !category.agentId) {
        throw new Error('Category has no AI agent configured');
      }

      const [agent] = await db.select()
        .from(schema.agents)
        .where(eq(schema.agents.id, category.agentId))
        .limit(1);

      if (!agent || !agent.credentials || !(agent.credentials as any).apiKey) {
        throw new Error('AI agent has no valid API key');
      }

      const apiKey = decrypt((agent.credentials as any).apiKey);
      const provider = agent.provider;

      // 5. Split into chunks
      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 512,
        chunkOverlap: 50,
      });

      const chunks = await splitter.splitText(text);
      console.log(`Split document into ${chunks.length} chunks using provider: ${provider}`);

      // 6. Initialize correct embedding provider
      let embeddings: any;
      if (provider === 'google') {
        embeddings = new GoogleGenerativeAIEmbeddings({
          apiKey: apiKey,
          modelName: 'embedding-001',
        });
      } else if (provider === 'openai') {
        embeddings = new OpenAIEmbeddings({
          openAIApiKey: apiKey,
          modelName: 'text-embedding-3-small',
        });
      } else {
        // Fallback to OpenAI if key looks like one, or error
        if (apiKey.startsWith('sk-')) {
          embeddings = new OpenAIEmbeddings({
            openAIApiKey: apiKey,
            modelName: 'text-embedding-3-small',
          });
        } else {
          throw new Error(`Embeddings are not yet supported for provider: ${provider}. Please use OpenAI or Google.`);
        }
      }

      // 7. Process chunks and save
      await db.delete(schema.knowledgeBaseChunks)
        .where(eq(schema.knowledgeBaseChunks.documentId, this.documentId));

      // Process in batches to avoid rate limits
      const batchSize = 10;
      for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        try {
          const batchEmbeddings = await embeddings.embedDocuments(batch);

          for (let j = 0; j < batch.length; j++) {
            await db.insert(schema.knowledgeBaseChunks).values({
              documentId: this.documentId,
              tenantId: this.tenantId,
              chunkIndex: i + j,
              content: batch[j],
              tokenCount: 0,
              embedding: batchEmbeddings[j],
            });
          }
        } catch (err: any) {
          console.error(`Failed to embed batch starting at ${i}:`, err.message);
          throw err;
        }
      }

      // 8. Update document status
      await db.update(schema.knowledgeBaseDocuments)
        .set({
          status: 'indexed',
          chunkCount: chunks.length,
          indexedAt: new Date(),
          errorMessage: null,
        })
        .where(eq(schema.knowledgeBaseDocuments.id, this.documentId));

      console.log(`Successfully indexed document: ${this.documentId}`);

    } catch (error: any) {
      console.error('Indexing failed:', error);
      await db.update(schema.knowledgeBaseDocuments)
        .set({
          status: 'error',
          errorMessage: error.message,
        })
        .where(eq(schema.knowledgeBaseDocuments.id, this.documentId));
      throw error;
    }
  }
}
