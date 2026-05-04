import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { ChatAnthropic } from '@langchain/anthropic';
import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { createRetrievalChain } from 'langchain/chains/retrieval';
import { createStuffDocumentsChain } from 'langchain/chains/combine_documents';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { Document } from '@langchain/core/documents';
import { BaseRetriever } from '@langchain/core/retrievers';
import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';
import { decrypt } from '../../utils/encryption';

class CustomRetriever extends BaseRetriever {
  lc_namespace = ['custom'];
  private tenantId: string;
  private embeddings: any;

  constructor(tenantId: string, embeddings: any) {
    super();
    this.tenantId = tenantId;
    this.embeddings = embeddings;
  }

  async _getRelevantDocuments(query: string): Promise<Document[]> {
    const [queryEmbedding] = await this.embeddings.embedDocuments([query]);
    
    const allChunks = await db.select()
      .from(schema.knowledgeBaseChunks)
      .where(eq(schema.knowledgeBaseChunks.tenantId, this.tenantId));

    const scoredChunks = allChunks.map(chunk => {
      const chunkEmbedding = typeof chunk.embedding === 'string' 
        ? JSON.parse(chunk.embedding) 
        : chunk.embedding;
      
      if (!Array.isArray(chunkEmbedding)) return { chunk, score: 0 };
      
      const score = cosineSimilarity(queryEmbedding, chunkEmbedding);
      return { chunk, score };
    });

    return scoredChunks
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => new Document({
        pageContent: item.chunk.content,
        metadata: { id: item.chunk.id, score: item.score },
      }));
  }
}

export class AgentFactory {
  static async createChain(conversationId: string, tenantId: string, categoryId: string) {
    // 1. Get Category and Agent info
    const [category] = await db.select()
      .from(schema.categories)
      .where(and(eq(schema.categories.id, categoryId), eq(schema.categories.tenantId, tenantId)))
      .limit(1);

    if (!category || !category.agentId) throw new Error('Category or Agent not found');

    const [agent] = await db.select()
      .from(schema.agents)
      .where(eq(schema.agents.id, category.agentId))
      .limit(1);

    if (!agent) throw new Error('Agent not found');

    // 2. Initialize LLM & Embeddings
    const credentials = agent.credentials as any;
    let apiKey = credentials.apiKey;
    if (apiKey && (apiKey.includes(':') || apiKey === '••••••••••••••••')) {
      apiKey = decrypt(apiKey);
    }

    let llm: any;
    let embeddings: any;
    const modelConfig = (agent.langchainConfig as any) || { temperature: 0.7, maxTokens: 1000 };

    switch (agent.provider) {
      case 'openai':
        llm = new ChatOpenAI({
          openAIApiKey: apiKey,
          modelName: agent.model || 'gpt-4o-mini',
          temperature: modelConfig.temperature,
          maxTokens: modelConfig.maxTokens,
          streaming: true,
        });
        embeddings = new OpenAIEmbeddings({
          openAIApiKey: apiKey,
          modelName: 'text-embedding-3-small',
        });
        break;
      case 'anthropic':
        llm = new ChatAnthropic({
          anthropicApiKey: apiKey,
          modelName: agent.model || 'claude-3-5-sonnet-20240620',
          temperature: modelConfig.temperature,
          maxTokens: modelConfig.maxTokens,
          streaming: true,
        });
        embeddings = new OpenAIEmbeddings({
          openAIApiKey: process.env.OPENAI_API_KEY,
          modelName: 'text-embedding-3-small',
        });
        break;
      case 'google':
        llm = new ChatGoogleGenerativeAI({
          apiKey: apiKey,
          modelName: agent.model || 'gemini-1.5-flash',
          temperature: modelConfig.temperature,
          maxOutputTokens: modelConfig.maxTokens,
        });
        embeddings = new GoogleGenerativeAIEmbeddings({
          apiKey: apiKey,
          modelName: 'embedding-001',
        });
        break;
      default:
        throw new Error(`Provider ${agent.provider} not supported yet`);
    }

    // 3. Setup Retriever
    const retriever = new CustomRetriever(tenantId, embeddings);

    // 4. Build Modern LCEL Chain
    const questionAnsweringPrompt = ChatPromptTemplate.fromMessages([
      ['system', `
        System Prompt: ${agent.langchainConfig?.systemPrompt || ''}
        Category Specific: ${category.systemPrompt || ''}
        
        Instructions: Answer the question based on the context provided below. If you don't know the answer, say you don't know.
        
        Context: {context}
      `],
      new MessagesPlaceholder('chat_history'),
      ['human', '{input}'],
    ]);

    const combineDocsChain = await createStuffDocumentsChain({
      llm,
      prompt: questionAnsweringPrompt,
    });

    const chain = await createRetrievalChain({
      retriever,
      combineDocsChain,
    });

    return chain;
  }
}

function cosineSimilarity(vecA: number[], vecB: number[]) {
  if (vecA.length !== vecB.length) return 0;
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  if (magA === 0 || magB === 0) return 0;
  return dotProduct / (magA * magB);
}
