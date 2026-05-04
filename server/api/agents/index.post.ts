import { db, schema } from '~~/db';

export default defineEventHandler(async (event) => {
  const auth = event.context.auth;
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  const body = await readBody(event);
  const { name, provider, model, credentials, langchainConfig, description } = body;

  if (!name || !provider || !model || !credentials) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
  }

  // Encrypt credentials if they contain sensitive info
  const encryptedCredentials = { ...credentials };
  if (credentials.apiKey) {
    encryptedCredentials.apiKey = encrypt(credentials.apiKey);
  }

  const [newAgent] = await db.insert(schema.agents).values({
    tenantId: auth.tenantId,
    name,
    description,
    provider,
    model,
    credentials: encryptedCredentials,
    langchainConfig: langchainConfig || { temperature: 0.7, maxTokens: 1000 },
  });

  return {
    status: 'success',
    id: (newAgent as any).id,
  };
});
