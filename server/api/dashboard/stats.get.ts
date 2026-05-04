import { db, schema } from '~~/db';
import { eq, count, and, isNull } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  // 1. Total Conversations
  const [convCount] = await db.select({ value: count() })
    .from(schema.conversations)
    .where(eq(schema.conversations.tenantId, auth.tenantId));

  // 2. Total Messages
  const [msgCount] = await db.select({ value: count() })
    .from(schema.messages)
    .innerJoin(schema.conversations, eq(schema.messages.conversationId, schema.conversations.id))
    .where(eq(schema.conversations.tenantId, auth.tenantId));

  // 3. Active Agents
  const [agentCount] = await db.select({ value: count() })
    .from(schema.agents)
    .where(and(
      eq(schema.agents.tenantId, auth.tenantId),
      isNull(schema.agents.deletedAt)
    ));

  // 4. Knowledge Base Count
  const [kbCount] = await db.select({ value: count() })
    .from(schema.knowledgeBaseDocuments)
    .where(and(
      eq(schema.knowledgeBaseDocuments.tenantId, auth.tenantId),
      eq(schema.knowledgeBaseDocuments.status, 'indexed'),
      isNull(schema.knowledgeBaseDocuments.deletedAt)
    ));

  return [
    { label: 'Total Conversations', value: (convCount?.value || 0).toLocaleString() },
    { label: 'Total Messages', value: (msgCount?.value || 0).toLocaleString() },
    { label: 'Active Agents', value: (agentCount?.value || 0).toLocaleString() },
    { label: 'Indexed Documents', value: (kbCount?.value || 0).toLocaleString() },
  ];
});
