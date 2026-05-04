import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { email, password } = body;

  if (!email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email and password are required',
    });
  }

  const [user] = await db.select()
    .from(schema.users)
    .where(and(eq(schema.users.email, email), eq(schema.users.isActive, 1)))
    .limit(1);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid credentials',
    });
  }

  // Get tenant info
  const [tenant] = await db.select()
    .from(schema.tenants)
    .where(eq(schema.tenants.id, user.tenantId))
    .limit(1);

  const token = await signToken({
    id: user.id,
    tenantId: user.tenantId,
    role: user.role,
  });

  // Set cookie
  setCookie(event, 'auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 8, // 8 hours
    path: '/',
  });

  // Update last login
  await db.update(schema.users)
    .set({ lastLoginAt: new Date() })
    .where(eq(schema.users.id, user.id));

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
