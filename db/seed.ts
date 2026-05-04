import { db } from './index';
import { tenants, users, agents } from './schema';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  console.log('Seeding initial data...');

  try {
    const tenantId = uuidv4();
    await db.insert(tenants).values({
      id: tenantId,
      name: 'Default Tenant',
      slug: 'default',
      embedToken: uuidv4().replace(/-/g, ''),
      settings: {
        primaryColor: '#3b82f6',
        botName: 'Chatingan',
        welcomeMessage: 'Hello! How can I help you today?',
      },
    });

    // 2. Create Admin User
    const passwordHash = await bcrypt.hash('admin123', 10);
    await db.insert(users).values({
      tenantId: tenantId,
      name: 'Super Admin',
      email: 'admin@example.com',
      passwordHash: passwordHash,
      role: 'super_admin',
    });

    // 3. Create Default Agent (OpenAI placeholder)
    await db.insert(agents).values({
      tenantId: tenantId,
      name: 'OpenAI GPT-4o Mini',
      provider: 'openai',
      model: 'gpt-4o-mini',
      credentials: { apiKey: '' }, // Admin will need to update this
      langchainConfig: {
        temperature: 0.7,
        maxTokens: 1000,
      },
    });

    console.log('Seed completed successfully!');
    console.log('Admin Email: admin@example.com');
    console.log('Admin Password: admin123');
  } catch (error) {
    console.error('Seed failed:', error);
  } finally {
    process.exit(0);
  }
}

seed();
