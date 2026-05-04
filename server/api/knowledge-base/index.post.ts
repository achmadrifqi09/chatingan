import { db, schema } from '~~/db';
import crypto from 'crypto';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const body = await readBody(event);
  const { title, sourceType, sourceUrl, filePath, rawContent, categoryId } = body;

  if (!title || !sourceType) {
    throw createError({ statusCode: 400, statusMessage: 'Title and source type are required' });
  }

  if (!categoryId) {
    throw createError({ statusCode: 400, statusMessage: 'Category is required' });
  }

  const documentId = crypto.randomUUID();

  // 1. Create document
  await db.insert(schema.knowledgeBaseDocuments).values({
    id: documentId,
    tenantId: auth.tenantId,
    title,
    sourceType,
    sourceUrl,
    filePath,
    rawContent: rawContent || '',
    status: 'pending',
    createdBy: auth.userId,
  });

  // 2. Associate with category
  await db.insert(schema.categoryKnowledgeBase).values({
    categoryId,
    documentId,
  });

  // 3. Start indexing
  await addIndexingJob(documentId, auth.tenantId);

  return {
    status: 'success',
    id: documentId,
  };
});
