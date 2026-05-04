import { db, schema } from '~~/db';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const body = await readBody(event);
  const { name, slug, description, icon, color, agentId, sortOrder, systemPrompt } = body;

  if (!name || !slug) {
    throw createError({ statusCode: 400, statusMessage: 'Name and slug are required' });
  }

  const [newCategory] = await db.insert(schema.categories).values({
    tenantId: auth.tenantId,
    name,
    slug,
    description,
    icon,
    color,
    agentId,
    sortOrder: sortOrder || 0,
    systemPrompt,
  });

  return {
    status: 'success',
    id: (newCategory as any).id,
  };
});
