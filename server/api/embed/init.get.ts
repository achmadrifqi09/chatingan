import { db, schema } from '~~/db';
import { eq, and, isNull } from 'drizzle-orm';

export default defineEventHandler(async event => {
  const query = getQuery(event);
  const token = query.token as string;

  if (!token) {
    throw createError({ statusCode: 400, statusMessage: 'Embed token is required' });
  }

  // 1. Fetch tenant
  const [tenant] = await db
    .select()
    .from(schema.tenants)
    .where(and(eq(schema.tenants.embedToken, token), eq(schema.tenants.isActive, 1)))
    .limit(1);

  if (!tenant) {
    throw createError({ statusCode: 404, statusMessage: 'Invalid embed token' });
  }

  // 2. Fetch active categories
  const categories = await db
    .select()
    .from(schema.categories)
    .where(
      and(
        eq(schema.categories.tenantId, tenant.id),
        eq(schema.categories.isActive, 1),
        isNull(schema.categories.deletedAt)
      )
    )
    .orderBy(schema.categories.sortOrder);

  return {
    tenant: {
      name: tenant.name,
      settings: tenant.settings,
    },
    categories: categories.map(c => ({
      id: c.id,
      name: c.name,
      description: c.description,
      icon: c.icon,
      color: c.color,
    })),
  };
});
