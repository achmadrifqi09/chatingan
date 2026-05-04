import { db, schema } from '~~/db';
import { eq, and, isNull } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const documents = await db.select()
    .from(schema.knowledgeBaseDocuments)
    .where(and(eq(schema.knowledgeBaseDocuments.tenantId, auth.tenantId), isNull(schema.knowledgeBaseDocuments.deletedAt)))
    .orderBy(schema.knowledgeBaseDocuments.createdAt);

  return documents;
});
