import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { sessionToken, conversationId, content } = body;

  if (!sessionToken || !conversationId || !content) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
  }

  // 1. Validate session and conversation
  const [conv] = await db.select()
    .from(schema.conversations)
    .where(and(eq(schema.conversations.id, conversationId), eq(schema.conversations.sessionToken, sessionToken)))
    .limit(1);

  if (!conv || conv.status !== 'active') {
    throw createError({ statusCode: 403, statusMessage: 'Invalid or inactive conversation' });
  }

  // 2. Category Routing
  const { routeCategory } = await import('../../services/langchain/categoryRouter');
  const detectedCategoryId = await routeCategory(content, conv.tenantId, conv.categoryId!);
  
  if (detectedCategoryId !== conv.categoryId) {
    console.log(`Switching category from ${conv.categoryId} to ${detectedCategoryId}`);
    await db.update(schema.conversations)
      .set({ categoryId: detectedCategoryId })
      .where(eq(schema.conversations.id, conversationId));
  }

  // 4. Save user message
  const [userMsg] = await db.insert(schema.messages).values({
    conversationId: conversationId,
    role: 'user',
    content: content,
    categoryId: detectedCategoryId,
  });

  return {
    messageId: (userMsg as any).id,
    status: 'processing',
    categoryId: detectedCategoryId,
  };
});
