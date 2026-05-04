import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  const id = getRouterParam(event, 'id');

  if (!auth || !id) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const [agent] = await db.select()
    .from(schema.agents)
    .where(and(eq(schema.agents.id, id), eq(schema.agents.tenantId, auth.tenantId)))
    .limit(1);

  if (!agent) {
    throw createError({ statusCode: 404, statusMessage: 'Agent not found' });
  }

  // Redact API key
  const credentials = { ...agent.credentials as any };
  if (credentials.apiKey) {
    credentials.apiKey = '••••••••';
  }

  return {
    ...agent,
    credentials
  };
});
