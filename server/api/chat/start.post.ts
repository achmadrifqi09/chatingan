import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { embedToken, categoryId, customerMeta } = body;

  if (!embedToken || !categoryId) {
    throw createError({ statusCode: 400, statusMessage: 'Embed token and category are required' });
  }

  // 1. Validate tenant
  const [tenant] = await db.select()
    .from(schema.tenants)
    .where(and(eq(schema.tenants.embedToken, embedToken), eq(schema.tenants.isActive, 1)))
    .limit(1);

  if (!tenant) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid embed token' });
  }

  // 2. Validate category
  const [category] = await db.select()
    .from(schema.categories)
    .where(and(eq(schema.categories.id, categoryId), eq(schema.categories.tenantId, tenant.id)))
    .limit(1);

  if (!category) {
    throw createError({ statusCode: 404, statusMessage: 'Category not found' });
  }

  // 3. Create conversation
  const conversationId = uuidv4();
  const sessionToken = uuidv4();

  await db.insert(schema.conversations).values({
    id: conversationId,
    tenantId: tenant.id,
    categoryId: categoryId,
    sessionToken: sessionToken,
    customerMeta: customerMeta || {},
    status: 'active',
  });

  // 4. Personalized Welcome Message (PRD 6.5.4)
  const botName = (tenant.settings as any)?.botName || 'Assistant';
  let welcomeMessage = (tenant.settings as any)?.welcomeMessage;

  if (!welcomeMessage) {
    const { ChatOpenAI } = await import('@langchain/openai');
    const llm = new ChatOpenAI({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'gpt-4o-mini',
      temperature: 0.7,
    });

    const prompt = `
      Kamu adalah asisten ${botName} untuk kategori ${category.name}.
      Berikan pesan pembuka singkat (1-2 kalimat) yang ramah dan
      informasikan bahwa kamu siap membantu topik ${category.description || category.name}.
    `;

    try {
      const response = await llm.predict(prompt);
      welcomeMessage = response.trim();
    } catch {
      welcomeMessage = `Hello! I am ${botName}, your ${category.name} assistant. How can I help you today?`;
    }
  }

  await db.insert(schema.messages).values({
    conversationId: conversationId,
    role: 'assistant',
    content: welcomeMessage,
    categoryId: categoryId,
  });

  return {
    conversationId,
    sessionToken,
    welcomeMessage,
    categoryInfo: {
      name: category.name,
      description: category.description,
    }
  };
});
