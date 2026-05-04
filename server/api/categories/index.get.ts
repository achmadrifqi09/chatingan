import { db, schema } from '~~/db';
import { eq, and, isNull } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const categories = await db.select()
    .from(schema.categories)
    .where(and(eq(schema.categories.tenantId, auth.tenantId), isNull(schema.categories.deletedAt)))
    .orderBy(schema.categories.sortOrder);

  return categories;
});
