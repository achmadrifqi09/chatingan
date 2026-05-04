import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const id = getRouterParam(event, 'id');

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

  // Reset status to pending
  await db.update(schema.knowledgeBaseDocuments)
    .set({ status: 'pending', errorMessage: null })
    .where(eq(schema.knowledgeBaseDocuments.id, id));

  // Re-trigger indexing
  await addIndexingJob(id, auth.tenantId);

  return { success: true };
});
