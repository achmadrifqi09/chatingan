import { db, schema } from '~~/db';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token');

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  const payload = await verifyToken(token);

  if (!payload || !payload.id) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  const [user] = await db.select()
    .from(schema.users)
    .where(eq(schema.users.id, payload.id as string))
    .limit(1);

  if (!user || !user.isActive) {
    throw createError({
      statusCode: 401,
      statusMessage: 'User not found or inactive',
    });
  }

  const [tenant] = await db.select()
    .from(schema.tenants)
    .where(eq(schema.tenants.id, user.tenantId))
    .limit(1);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    tenant: {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
    },
  };
});
