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

  // Fetch document
  const [doc] = await db.select()
    .from(schema.knowledgeBaseDocuments)
    .where(and(eq(schema.knowledgeBaseDocuments.id, id), eq(schema.knowledgeBaseDocuments.tenantId, auth.tenantId)))
    .limit(1);

  if (!doc) {
    throw createError({ statusCode: 404, statusMessage: 'Document not found' });
  }

  // Fetch associated categories
  const categories = await db.select({
    id: schema.categories.id,
    name: schema.categories.name,
  })
    .from(schema.categoryKnowledgeBase)
    .innerJoin(schema.categories, eq(schema.categoryKnowledgeBase.categoryId, schema.categories.id))
    .where(eq(schema.categoryKnowledgeBase.documentId, id));

  return {
    ...doc,
    categories,
  };
});
