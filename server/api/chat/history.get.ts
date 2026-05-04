import { db, schema } from '~~/db';
import { eq, and, asc } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const conversationId = query.conversationId as string;
  const sessionToken = query.sessionToken as string;

  if (!conversationId || !sessionToken) {
    throw createError({ statusCode: 400, statusMessage: 'Missing parameters' });
  }

  // 1. Validate session
  const [conv] = await db.select()
    .from(schema.conversations)
    .where(and(eq(schema.conversations.id, conversationId), eq(schema.conversations.sessionToken, sessionToken)))
    .limit(1);

  if (!conv) {
    throw createError({ statusCode: 403, statusMessage: 'Invalid session' });
  }

  // 2. Fetch all messages
  const messages = await db.select()
    .from(schema.messages)
    .where(eq(schema.messages.conversationId, conversationId))
    .orderBy(asc(schema.messages.createdAt));

  return {
    messages,
  };
});
