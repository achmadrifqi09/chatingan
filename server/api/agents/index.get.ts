import { db, schema } from '~~/db';
import { eq, and, isNull } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const agents = await db.select({
    id: schema.agents.id,
    name: schema.agents.name,
    description: schema.agents.description,
    provider: schema.agents.provider,
    model: schema.agents.model,
    isActive: schema.agents.isActive,
    createdAt: schema.agents.createdAt,
    updatedAt: schema.agents.updatedAt,
  })
    .from(schema.agents)
    .where(and(eq(schema.agents.tenantId, auth.tenantId), isNull(schema.agents.deletedAt)));

  return agents;
});
