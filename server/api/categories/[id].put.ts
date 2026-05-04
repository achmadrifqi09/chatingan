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
    throw createError({ statusCode: 400, statusMessage: 'Category ID is required' });
  }

  // Ensure category belongs to tenant
  const [category] = await db.select()
    .from(schema.categories)
    .where(and(eq(schema.categories.id, id), eq(schema.categories.tenantId, auth.tenantId)))
    .limit(1);

  if (!category) {
    throw createError({ statusCode: 404, statusMessage: 'Category not found' });
  }

  // Update category
  await db.update(schema.categories)
    .set({
      name: body.name,
      slug: body.slug,
      description: body.description,
      agentId: body.agentId,
      color: body.color,
      icon: body.icon,
      sortOrder: body.sortOrder,
      updatedAt: new Date(),
    })
    .where(eq(schema.categories.id, id));

  return { success: true };
});
