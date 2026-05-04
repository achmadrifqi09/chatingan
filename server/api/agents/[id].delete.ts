import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const id = getRouterParam(event, 'id');
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' });

  await db.delete(schema.agents)
    .where(and(eq(schema.agents.id, id), eq(schema.agents.tenantId, auth.tenantId)));

  return { status: 'success' };
});
