import { db, schema } from '~~/db';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const [tenant] = await db.select()
    .from(schema.tenants)
    .where(eq(schema.tenants.id, auth.tenantId))
    .limit(1);

  if (!tenant) {
    throw createError({ statusCode: 404, statusMessage: 'Tenant not found' });
  }

  return {
    name: tenant.name,
    settings: tenant.settings || {
      botName: 'Assistant',
      welcomeMessage: 'Pilih topik untuk mulai mengobrol dengan asisten AI kami.',
      primaryColor: '#84cc16'
    }
  };
});
