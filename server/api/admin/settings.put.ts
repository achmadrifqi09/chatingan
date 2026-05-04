import { db, schema } from '~~/db';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const body = await readBody(event);
  const { name, settings } = body;

  await db.update(schema.tenants)
    .set({
      name,
      settings,
      updatedAt: new Date(),
    })
    .where(eq(schema.tenants.id, auth.tenantId));

  return { success: true, message: 'Pengaturan berhasil diperbarui' };
});
