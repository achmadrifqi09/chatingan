import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const id = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Document ID is required' });
  }

  // Ensure document belongs to tenant
  const [doc] = await db.select()
    .from(schema.knowledgeBaseDocuments)
    .where(and(eq(schema.knowledgeBaseDocuments.id, id), eq(schema.knowledgeBaseDocuments.tenantId, auth.tenantId)))
    .limit(1);

  if (!doc) {
    throw createError({ statusCode: 404, statusMessage: 'Document not found' });
  }

  // Update document
  await db.update(schema.knowledgeBaseDocuments)
    .set({
      title: body.title,
      sourceType: body.sourceType,
      sourceUrl: body.sourceUrl,
      rawContent: body.rawContent || '',
      updatedAt: new Date(),
      // Reset status to pending to trigger re-indexing
      status: 'pending',
    })
    .where(eq(schema.knowledgeBaseDocuments.id, id));

  // Update category association
  if (body.categoryId) {
    await db.delete(schema.categoryKnowledgeBase)
      .where(eq(schema.categoryKnowledgeBase.documentId, id));
    
    await db.insert(schema.categoryKnowledgeBase).values({
      categoryId: body.categoryId,
      documentId: id,
    });
  }

  // Re-trigger indexing
  await addIndexingJob(id, auth.tenantId);

  return { success: true };
});
