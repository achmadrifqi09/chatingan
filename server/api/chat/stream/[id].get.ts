import { db, schema } from '~~/db';
import { eq, and, desc } from 'drizzle-orm';
import { AgentFactory } from '../../../services/langchain/agentFactory';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

export default defineEventHandler(async (event) => {
  const conversationId = getRouterParam(event, 'id');
  const sessionToken = getQuery(event).sessionToken as string;

  if (!conversationId || !sessionToken) {
    throw createError({ statusCode: 400, statusMessage: 'Missing parameters' });
  }

  // 1. Validate session
  const [conv] = await db.select()
    .from(schema.conversations)
    .where(and(eq(schema.conversations.id, conversationId), eq(schema.conversations.sessionToken, sessionToken)))
    .limit(1);

  if (!conv || conv.status !== 'active') {
    throw createError({ statusCode: 403, statusMessage: 'Invalid conversation' });
  }

  // 2. Get chat history
  const history = await db.select()
    .from(schema.messages)
    .where(eq(schema.messages.conversationId, conversationId))
    .orderBy(desc(schema.messages.createdAt))
    .limit(11); // Last 10 + current user message

  const lastMsg = history[0];
  if (!lastMsg || lastMsg.role !== 'user') {
    throw createError({ statusCode: 400, statusMessage: 'Last message must be from user' });
  }

  // Convert to LangChain format (skip lastMsg as it's the input)
  const chatHistory = history.slice(1).reverse().map(msg => {
    return msg.role === 'user' ? new HumanMessage(msg.content) : new AIMessage(msg.content);
  });

  // 3. Initialize SSE
  event.node.res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  const send = (data: any) => {
    event.node.res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    // 4. Create Modern Chain
    const chain = await AgentFactory.createChain(conversationId, conv.tenantId, conv.categoryId!);

    let fullResponse = '';

    // 5. Run Chain with modern streaming API
    const stream = await chain.stream({
      input: lastMsg.content,
      chat_history: chatHistory,
    });

    for await (const chunk of stream) {
      if (chunk.answer) {
        fullResponse += chunk.answer;
        send({ type: 'chunk', content: chunk.answer });
      }
    }

    // 6. Save AI response to DB
    await db.insert(schema.messages).values({
      conversationId: conversationId,
      role: 'assistant',
      content: fullResponse,
      categoryId: conv.categoryId,
    });

    send({ type: 'done' });
  } catch (error: any) {
    console.error('Streaming error:', error);
    send({ type: 'error', message: error.message });
  } finally {
    event.node.res.end();
  }
});
