import { ChatOpenAI } from '@langchain/openai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatAnthropic } from '@langchain/anthropic';
import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';
import { decrypt } from '../../utils/encryption';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const body = await readBody(event);
  const { provider, credentials, agentId, model } = body;

  let apiKey = credentials?.apiKey;

  // If agentId is provided, fetch and decrypt the existing key
  if (agentId && (!apiKey || apiKey === agentId || apiKey === '••••••••••••••••')) {
    const [agent] = await db.select()
      .from(schema.agents)
      .where(and(eq(schema.agents.id, agentId), eq(schema.agents.tenantId, auth.tenantId)))
      .limit(1);

    if (!agent) {
      throw createError({ statusCode: 404, statusMessage: 'Agent not found' });
    }

    if (agent.credentials && (agent.credentials as any).apiKey) {
      apiKey = decrypt((agent.credentials as any).apiKey);
    }
  }

  if (!apiKey || apiKey === '••••••••••••••••') {
    throw createError({ statusCode: 400, statusMessage: 'Valid API Key is required' });
  }

  try {
    if (provider === 'openai') {
      const llm = new ChatOpenAI({
        openAIApiKey: apiKey,
        modelName: model || 'gpt-4o-mini',
        maxRetries: 0,
      });
      await llm.predict('ping');
    } else if (provider === 'google') {
      const llm = new ChatGoogleGenerativeAI({
        apiKey: apiKey,
        modelName: model || 'gemini-1.5-flash',
        maxRetries: 0,
      });
      await llm.predict('ping');
    } else if (provider === 'anthropic') {
      const llm = new ChatAnthropic({
        anthropicApiKey: apiKey,
        modelName: model || 'claude-3-5-sonnet-20240620',
        maxRetries: 0,
      });
      await llm.predict('ping');
    } else {
      throw new Error(`Connection test not supported for provider: ${provider}`);
    }
    
    return { success: true, message: 'Connection successful!' };
  } catch (error: any) {
    console.error('Connection test failed:', error);
    throw createError({
      statusCode: 400,
      statusMessage: `Connection failed: ${error.message}`,
    });
  }
});
