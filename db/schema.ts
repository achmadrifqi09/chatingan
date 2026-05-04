import { mysqlTable, char, varchar, tinyint, json, timestamp, text, mysqlEnum, int, float, date, unique, index, longtext, foreignKey } from 'drizzle-orm/mysql-core';
import { sql } from 'drizzle-orm';

// Tenant (multi-tenant support)
export const tenants = mysqlTable('tenants', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  embedToken: varchar('embed_token', { length: 64 }).notNull().unique(),
  isActive: tinyint('is_active').notNull().default(1),
  settings: json('settings'), // configuration UI widget (warna, nama bot, dll)
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
  deletedAt: timestamp('deleted_at'),
});

// Users (Admin & Operator)
export const users = mysqlTable('users', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  tenantId: char('tenant_id', { length: 36 }).notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: mysqlEnum('role', ['super_admin', 'admin', 'operator']).notNull().default('operator'),
  isActive: tinyint('is_active').notNull().default(1),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => ({
  uqUserEmailTenant: unique('uq_user_email_tenant').on(table.email, table.tenantId),
}));

// AI Agent Configuration
export const agents = mysqlTable('agents', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  tenantId: char('tenant_id', { length: 36 }).notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  provider: mysqlEnum('provider', ['openai', 'anthropic', 'google', 'groq', 'ollama', 'custom']).notNull(),
  model: varchar('model', { length: 100 }).notNull(), // e.g. 'gpt-4o', 'claude-3-5-sonnet'
  credentials: json('credentials').notNull(), // ENCRYPTED: { apiKey, orgId, baseUrl, ... }
  langchainConfig: json('langchain_config'), // temperature, maxTokens, systemPrompt, tools[]
  isActive: tinyint('is_active').notNull().default(1),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
  deletedAt: timestamp('deleted_at'),
});

// Kategori Chat
export const categories = mysqlTable('categories', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  tenantId: char('tenant_id', { length: 36 }).notNull().references(() => tenants.id),
  agentId: char('agent_id', { length: 36 }).references(() => agents.id),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull(),
  description: text('description'),
  icon: varchar('icon', { length: 100 }), // icon name (lucide)
  color: varchar('color', { length: 7 }), // hex color
  isActive: tinyint('is_active').notNull().default(1),
  sortOrder: int('sort_order').notNull().default(0),
  systemPrompt: text('system_prompt'), // override system prompt khusus kategori ini
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => ({
  uqCategorySlugTenant: unique('uq_category_slug_tenant').on(table.slug, table.tenantId),
}));

// Knowledge Base Documents
export const knowledgeBaseDocuments = mysqlTable('knowledge_base_documents', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  tenantId: char('tenant_id', { length: 36 }).notNull().references(() => tenants.id),
  title: varchar('title', { length: 500 }).notNull(),
  sourceType: mysqlEnum('source_type', ['text', 'file', 'url', 'faq']).notNull(),
  sourceUrl: varchar('source_url', { length: 2000 }),
  filePath: varchar('file_path', { length: 1000 }),
  rawContent: longtext('raw_content').notNull(),
  status: mysqlEnum('status', ['pending', 'indexing', 'indexed', 'error']).notNull().default('pending'),
  errorMessage: text('error_message'),
  chunkCount: int('chunk_count').notNull().default(0),
  indexedAt: timestamp('indexed_at'),
  createdBy: char('created_by', { length: 36 }).references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
  deletedAt: timestamp('deleted_at'),
});

// Pivot: Category <-> Knowledge Base Documents
export const categoryKnowledgeBase = mysqlTable('category_knowledge_base', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  categoryId: char('category_id', { length: 36 }).notNull(),
  documentId: char('document_id', { length: 36 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  uqCatDoc: unique('uq_cat_doc').on(table.categoryId, table.documentId),
  catFk: foreignKey({
    name: 'cat_kb_cat_id_fk',
    columns: [table.categoryId],
    foreignColumns: [categories.id],
  }).onDelete('cascade'),
  docFk: foreignKey({
    name: 'cat_kb_doc_id_fk',
    columns: [table.documentId],
    foreignColumns: [knowledgeBaseDocuments.id],
  }).onDelete('cascade'),
}));

// Embedding Chunks
export const knowledgeBaseChunks = mysqlTable('knowledge_base_chunks', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  documentId: char('document_id', { length: 36 }).notNull(),
  tenantId: char('tenant_id', { length: 36 }).notNull().references(() => tenants.id),
  chunkIndex: int('chunk_index').notNull(),
  content: text('content').notNull(),
  tokenCount: int('token_count').notNull().default(0),
  embedding: json('embedding').notNull(), // float array
  metadata: json('metadata'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  idxChunkDocument: index('idx_chunk_document').on(table.documentId),
  idxChunkTenant: index('idx_chunk_tenant').on(table.tenantId),
  docFk: foreignKey({
    name: 'kb_chunks_doc_id_fk',
    columns: [table.documentId],
    foreignColumns: [knowledgeBaseDocuments.id],
  }).onDelete('cascade'),
}));

// Conversation Sessions
export const conversations = mysqlTable('conversations', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  tenantId: char('tenant_id', { length: 36 }).notNull().references(() => tenants.id),
  categoryId: char('category_id', { length: 36 }).references(() => categories.id),
  sessionToken: varchar('session_token', { length: 128 }).notNull().unique(),
  customerId: varchar('customer_id', { length: 255 }),
  customerMeta: json('customer_meta'),
  status: mysqlEnum('status', ['active', 'closed', 'idle']).notNull().default('active'),
  source: mysqlEnum('source', ['web', 'mobile', 'api']).notNull().default('web'),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  lastActivity: timestamp('last_activity').notNull().defaultNow().onUpdateNow(),
  closedAt: timestamp('closed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
}, (table) => ({
  idxConvTenant: index('idx_conv_tenant').on(table.tenantId),
  idxConvSession: index('idx_conv_session').on(table.sessionToken),
}));

// Messages
export const messages = mysqlTable('messages', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  conversationId: char('conversation_id', { length: 36 }).notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  role: mysqlEnum('role', ['user', 'assistant', 'system']).notNull(),
  content: text('content').notNull(),
  categoryId: char('category_id', { length: 36 }).references(() => categories.id),
  agentId: char('agent_id', { length: 36 }).references(() => agents.id),
  meta: json('meta'), // { tokens_used, latency_ms, switch_reason, ... }
  isSwitched: tinyint('is_switched').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  idxMsgConv: index('idx_msg_conv').on(table.conversationId),
  idxMsgCreated: index('idx_msg_created').on(table.createdAt),
}));

// Category Switch Log
export const categorySwitchLogs = mysqlTable('category_switch_logs', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  conversationId: char('conversation_id', { length: 36 }).notNull().references(() => conversations.id),
  messageId: char('message_id', { length: 36 }).notNull().references(() => messages.id),
  fromCategoryId: char('from_category_id', { length: 36 }).references(() => categories.id),
  toCategoryId: char('to_category_id', { length: 36 }).notNull().references(() => categories.id),
  triggerText: text('trigger_text').notNull(),
  confidenceScore: float('confidence_score'),
  switchedAt: timestamp('switched_at').notNull().defaultNow(),
});

// Daily Stats
export const conversationStatsDaily = mysqlTable('conversation_stats_daily', {
  id: char('id', { length: 36 }).primaryKey().default(sql`(UUID())`),
  tenantId: char('tenant_id', { length: 36 }).notNull().references(() => tenants.id),
  statDate: date('stat_date').notNull(),
  totalConversations: int('total_conversations').notNull().default(0),
  totalMessages: int('total_messages').notNull().default(0),
  avgMessagesPerConv: float('avg_messages_per_conv').notNull().default(0),
  avgResponseTimeMs: float('avg_response_time_ms').notNull().default(0),
  totalSwitches: int('total_switches').notNull().default(0),
  byCategory: json('by_category'),
  bySource: json('by_source'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
}, (table) => ({
  uqStatsTenantDate: unique('uq_stats_tenant_date').on(table.tenantId, table.statDate),
}));
