import { db, schema } from '~~/db';
import { eq, and } from 'drizzle-orm';
import { ChatOpenAI } from '@langchain/openai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { decrypt } from '../../utils/encryption';

export async function routeCategory(content: string, tenantId: string, currentCategoryId: string) {
  // 1. Get all categories for this tenant
  const categories = await db.select()
    .from(schema.categories)
    .where(and(eq(schema.categories.tenantId, tenantId), eq(schema.categories.isActive, 1)));

  if (categories.length <= 1) return currentCategoryId;

  // 2. Determine which agent to use for routing
  // We'll try to use the agent from the current category first
  const currentCategory = categories.find(c => c.id === currentCategoryId);
  let agentId = currentCategory?.agentId;

  if (!agentId) {
    // Fallback to the first available agent for the tenant
    const [firstAgent] = await db.select()
      .from(schema.agents)
      .where(eq(schema.agents.tenantId, tenantId))
      .limit(1);
    agentId = firstAgent?.id;
  }

  if (!agentId) {
    console.warn(`No agent found for tenant ${tenantId} to perform category routing`);
    return currentCategoryId;
  }

  const [agent] = await db.select()
    .from(schema.agents)
    .where(eq(schema.agents.id, agentId))
    .limit(1);

  if (!agent || !agent.credentials) {
    return currentCategoryId;
  }

  const apiKey = decrypt((agent.credentials as any).apiKey);
  const provider = agent.provider;

  // 3. Initialize the correct LLM provider
  let llm: any;
  if (provider === 'google') {
    llm = new ChatGoogleGenerativeAI({
      apiKey: apiKey,
      modelName: agent.model || 'gemini-1.5-flash',
      temperature: 0,
    });
  } else if (provider === 'openai') {
    llm = new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName: agent.model || 'gpt-4o-mini',
      temperature: 0,
    });
  } else {
    // Fallback or skip routing if provider not supported for routing yet
    return currentCategoryId;
  }

  const categoriesDesc = categories.map(c => `- ${c.id}: ${c.name} (${c.description})`).join('\n');

  const prompt = `
    User Message: "${content}"
    Current Category ID: ${currentCategoryId}
    
    Available Categories:
    ${categoriesDesc}
    
    Based on the user message, determine if the user wants to talk about a different category.
    If the current category is still relevant, return the Current Category ID.
    If a different category is clearly more relevant, return that Category ID.
    Return ONLY the Category ID.
  `;

  try {
    const response = await llm.predict(prompt);
    const detectedId = response.trim();
    
    const validCategory = categories.find(c => c.id === detectedId);
    return validCategory ? validCategory.id : currentCategoryId;
  } catch (error) {
    console.error('Category routing failed:', error);
    return currentCategoryId;
  }
}
