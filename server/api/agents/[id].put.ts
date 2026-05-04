import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const id = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Agent ID is required' });
  }

  // Ensure agent belongs to tenant
  const [agent] = await db.select()
    .from(schema.agents)
    .where(and(eq(schema.agents.id, id), eq(schema.agents.tenantId, auth.tenantId)))
    .limit(1);

  if (!agent) {
    throw createError({ statusCode: 404, statusMessage: 'Agent not found' });
  }

  const updateData: any = {
    name: body.name,
    provider: body.provider,
    model: body.model,
    description: body.description,
    langchainConfig: body.langchainConfig,
    updatedAt: new Date(),
  };

  // Only update credentials if a new API key is provided
  if (body.credentials?.apiKey && !body.credentials.apiKey.startsWith('••••')) {
    const encryptedKey = encrypt(body.credentials.apiKey);
    updateData.credentials = { apiKey: encryptedKey };
  }

  await db.update(schema.agents)
    .set(updateData)
    .where(eq(schema.agents.id, id));

  return { success: true };
});
