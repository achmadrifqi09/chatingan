import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const id = getRouterParam(event, 'id');
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' });

  await db.update(schema.categories)
    .set({ deletedAt: new Date() })
    .where(and(eq(schema.categories.id, id), eq(schema.categories.tenantId, auth.tenantId)));

  return { status: 'success' };
});
