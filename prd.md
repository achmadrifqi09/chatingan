# PRD — ChatBot Embeddable Customer Chat Platform

**Document Version:** 1.0.0
**Status:** Draft — Ready for Engineering Review
**Date:** 2026-05-04
**Author:** Product Team
**Audience:** AI Agent Engineer, Backend Engineer, Frontend Engineer, QA Engineer

---

## Table of Contents

1. [Overview & Vision](#1-overview--vision)
2. [Stakeholders & Roles](#2-stakeholders--roles)
3. [Tech Stack & Architecture](#3-tech-stack--architecture)
4. [System Architecture Diagram](#4-system-architecture-diagram)
5. [Database Schema](#5-database-schema)
6. [Feature Specifications](#6-feature-specifications)
   - 6.1 [Autentikasi & Multi-Tenant](#61-autentikasi--multi-tenant)
   - 6.2 [Kategori Chat](#62-kategori-chat)
   - 6.3 [Knowledge Base](#63-knowledge-base)
   - 6.4 [Agent Management](#64-agent-management)
   - 6.5 [Chat Engine & Conversation Flow](#65-chat-engine--conversation-flow)
   - 6.6 [Auto Category Switch (Out-of-Topic Handling)](#66-auto-category-switch-out-of-topic-handling)
   - 6.7 [Dashboard & Statistik](#67-dashboard--statistik)
   - 6.8 [Integrasi Web (Tag Script)](#68-integrasi-web-tag-script)
   - 6.9 [Integrasi Mobile (WebView)](#69-integrasi-mobile-webview)
7. [API Contract](#7-api-contract)
8. [UI/UX Specifications](#8-uiux-specifications)
9. [Non-Functional Requirements](#9-non-functional-requirements)
10. [Security Requirements](#10-security-requirements)
11. [Testing & QA Checkpoints](#11-testing--qa-checkpoints)
12. [Deployment & DevOps](#12-deployment--devops)
13. [Milestones & Sprint Plan](#13-milestones--sprint-plan)
14. [Glossary](#14-glossary)
15. [Open Questions & Risks](#15-open-questions--risks)

---

## 1. Overview & Vision

### 1.1 Deskripsi Produk

**ChatBot** adalah platform chat customer service berbasis AI yang dapat di-embed ke website maupun aplikasi mobile. Platform ini memungkinkan bisnis membuat bot percakapan yang cerdas, dikategorisasi, dan didukung oleh knowledge base yang dapat dikonfigurasi. Bot menjawab pertanyaan customer berdasarkan knowledge base yang di-assign ke kategori chat, dan secara otomatis berpindah kategori ketika pertanyaan customer berada di luar topik kategori saat ini.

### 1.2 Problem Statement

Bisnis menghadapi tantangan dalam memberikan customer support yang konsisten, cepat, dan tersedia 24/7. Solusi chatbot yang ada sering kali:

- Tidak fleksibel dalam mengganti AI provider/model
- Tidak mendukung knowledge base yang terorganisir per topik
- Sulit di-embed ke berbagai platform (web & mobile)
- Tidak memiliki visibilitas statistik percakapan yang memadai

### 1.3 Goals & Success Metrics

| Goal                    | KPI                                  | Target     |
| ----------------------- | ------------------------------------ | ---------- |
| Respons AI yang relevan | % pertanyaan terjawab tanpa eskalasi | > 80%      |
| Waktu respons bot       | Rata-rata latency per pesan          | < 3 detik  |
| Auto-switch akurasi     | % switch kategori yang tepat         | > 75%      |
| Embeddability           | Waktu integrasi ke web baru          | < 10 menit |
| Uptime sistem           | Availability SLA                     | 99.5%      |

### 1.4 Out of Scope (v1.0)

- Live handoff ke human agent (direncanakan v1.1)
- Voice/audio support
- Multi-bahasa UI admin (hanya Bahasa Indonesia & English)
- Native SDK mobile (hanya WebView)

---

## 2. Stakeholders & Roles

| Role                    | Tanggung Jawab                                                |
| ----------------------- | ------------------------------------------------------------- |
| **Super Admin**         | Kelola tenant, billing, sistem global                         |
| **Admin Tenant**        | Kelola kategori, knowledge base, agent, lihat semua statistik |
| **Operator**            | Kelola knowledge base & kategori, lihat statistik terbatas    |
| **Customer (End User)** | Berinteraksi dengan chat widget, tidak perlu login            |

---

## 3. Tech Stack & Architecture

### 3.1 Stack Utama

| Layer                | Teknologi                     | Versi Minimum   | Keterangan                                                                                                                    |
| -------------------- | ----------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Framework**        | Nuxt.js                       | 3.x (fullstack) | SSR + API routes via server/                                                                                                  |
| **Runtime**          | Node.js                       | 20 LTS          |                                                                                                                               |
| **Database**         | MySQL                         | 8.0+            | Primary datastore                                                                                                             |
| **ORM**              | Drizzle ORM                   | Latest          | Type-safe query builder untuk MySQL                                                                                           |
| **UI Components**    | shadcn-vue                    | Latest          | Port shadcn untuk Vue 3                                                                                                       |
| **Styling**          | Tailwind CSS                  | 3.x             | Utility-first CSS                                                                                                             |
| **AI Orchestration** | LangChain.js                  | Latest          | Agent & chain management                                                                                                      |
| **Vector Store**     | MySQL + pgvector alternatif   | —               | Embedding storage untuk knowledge base; gunakan libsql/turso jika MySQL tidak mendukung vector, atau chromadb sebagai sidecar |
| **Embedding Model**  | OpenAI text-embedding-3-small | —               | Atau model lain sesuai agent config                                                                                           |
| **Cache**            | Redis                         | 7.x             | Session, rate limiting, queue                                                                                                 |
| **Job Queue**        | BullMQ                        | Latest          | Async task (indexing dokumen, dll)                                                                                            |
| **Realtime**         | SSE (Server-Sent Events)      | —               | Streaming respons AI ke widget                                                                                                |
| **Auth**             | Nuxt Auth Utils + JWT         | —               | Session-based admin, JWT untuk widget                                                                                         |
| **File Storage**     | Local disk / S3-compatible    | —               | Upload dokumen knowledge base                                                                                                 |

### 3.2 Struktur Direktori Nuxt (Fullstack)

```
/
├── server/
│   ├── api/
│   │   ├── auth/
│   │   ├── categories/
│   │   ├── knowledge-base/
│   │   ├── agents/
│   │   ├── chat/
│   │   ├── dashboard/
│   │   └── embed/
│   ├── services/
│   │   ├── langchain/
│   │   │   ├── agentFactory.ts
│   │   │   ├── chainBuilder.ts
│   │   │   └── categoryRouter.ts
│   │   ├── knowledgeBase/
│   │   │   ├── indexer.ts
│   │   │   └── retriever.ts
│   │   └── session/
│   ├── middleware/
│   └── utils/
├── app/
│   ├── pages/
│   │   ├── admin/
│   │   └── embed/
│   ├── components/
│   │   ├── admin/
│   │   └── chat-widget/
│   └── composables/
├── public/
│   └── embed.js           ← Tag script yang di-load customer
└── db/
    ├── schema.ts
    └── migrations/
```

---

## 4. System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        EXTERNAL CLIENTS                              │
│                                                                      │
│  ┌──────────────────┐   ┌──────────────────┐   ┌────────────────┐  │
│  │  Website Klien   │   │  Mobile App      │   │  Admin Browser │  │
│  │  (Tag Script)    │   │  (WebView)       │   │                │  │
│  └────────┬─────────┘   └────────┬─────────┘   └───────┬────────┘  │
└───────────┼──────────────────────┼─────────────────────┼───────────┘
            │                      │                      │
            ▼                      ▼                      ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      NUXT.JS FULLSTACK SERVER                        │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  API Routes (/server/api/*)                                  │   │
│  │                                                              │   │
│  │  /embed/init  /chat/message  /chat/stream  /categories       │   │
│  │  /agents      /knowledge-base              /dashboard        │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
│                             │                                        │
│  ┌──────────────────────────▼───────────────────────────────────┐   │
│  │  Service Layer                                               │   │
│  │                                                              │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │   │
│  │  │ LangChain    │  │ KB Indexer/  │  │  Session &        │  │   │
│  │  │ Agent Factory│  │ Retriever    │  │  Category Router  │  │   │
│  │  └──────┬───────┘  └──────┬───────┘  └─────────┬─────────┘  │   │
│  └─────────┼────────────────┼───────────────────┼─────────────┘   │
└────────────┼────────────────┼───────────────────┼─────────────────┘
             │                │                   │
             ▼                ▼                   ▼
┌────────────────┐  ┌─────────────────┐  ┌──────────────────┐
│  AI Providers  │  │  MySQL Database │  │  Redis Cache     │
│                │  │                 │  │  + BullMQ Queue  │
│  OpenAI        │  │  - tenants      │  │                  │
│  Anthropic     │  │  - categories   │  │  - sessions      │
│  Gemini        │  │  - knowledge    │  │  - rate limits   │
│  Groq          │  │  - agents       │  │  - job queue     │
│  (via LangChain│  │  - conversations│  │                  │
│   credentials) │  │  - messages     │  │                  │
└────────────────┘  │  - embeddings   │  └──────────────────┘
                    └─────────────────┘
```

---

## 5. Database Schema

> Semua tabel menggunakan `created_at`, `updated_at` (TIMESTAMP), dan `deleted_at` (TIMESTAMP NULL) untuk soft delete kecuali disebutkan lain.

### 5.1 ERD Relasi Ringkas

```
tenants ──< users
tenants ──< categories ──< knowledge_base_documents
tenants ──< agents
categories >── agents (many-to-one: satu kategori punya satu agent aktif)
categories ──< category_knowledge_base (pivot)
conversations ──< messages
conversations >── categories
conversations >── tenants
sessions >── conversations
```

### 5.2 DDL Detail

```sql
-- Tenant (multi-tenant support)
CREATE TABLE tenants (
  id            CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  name          VARCHAR(255)  NOT NULL,
  slug          VARCHAR(100)  NOT NULL UNIQUE,
  embed_token   VARCHAR(64)   NOT NULL UNIQUE,  -- token untuk autentikasi embed
  is_active     TINYINT(1)    NOT NULL DEFAULT 1,
  settings      JSON,         -- konfigurasi UI widget (warna, nama bot, dll)
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at    TIMESTAMP     NULL
);

-- Users (Admin & Operator)
CREATE TABLE users (
  id            CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  tenant_id     CHAR(36)      NOT NULL,
  name          VARCHAR(255)  NOT NULL,
  email         VARCHAR(255)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('super_admin','admin','operator') NOT NULL DEFAULT 'operator',
  is_active     TINYINT(1)    NOT NULL DEFAULT 1,
  last_login_at TIMESTAMP     NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at    TIMESTAMP     NULL,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  UNIQUE KEY uq_user_email_tenant (email, tenant_id)
);

-- AI Agent Configuration
CREATE TABLE agents (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  tenant_id       CHAR(36)      NOT NULL,
  name            VARCHAR(255)  NOT NULL,
  description     TEXT,
  provider        ENUM('openai','anthropic','google','groq','ollama','custom') NOT NULL,
  model           VARCHAR(100)  NOT NULL,   -- e.g. 'gpt-4o', 'claude-3-5-sonnet'
  credentials     JSON          NOT NULL,   -- ENCRYPTED: { apiKey, orgId, baseUrl, ... }
  langchain_config JSON,                    -- temperature, maxTokens, systemPrompt, tools[]
  is_active       TINYINT(1)    NOT NULL DEFAULT 1,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP     NULL,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Kategori Chat
CREATE TABLE categories (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  tenant_id       CHAR(36)      NOT NULL,
  agent_id        CHAR(36)      NULL,       -- agent yang di-assign ke kategori ini
  name            VARCHAR(255)  NOT NULL,
  slug            VARCHAR(100)  NOT NULL,
  description     TEXT,
  icon            VARCHAR(100),             -- icon name (lucide) atau URL
  color           VARCHAR(7),              -- hex color untuk UI
  is_active       TINYINT(1)    NOT NULL DEFAULT 1,
  sort_order      INT           NOT NULL DEFAULT 0,
  system_prompt   TEXT,                    -- override system prompt khusus kategori ini
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP     NULL,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  FOREIGN KEY (agent_id)  REFERENCES agents(id),
  UNIQUE KEY uq_category_slug_tenant (slug, tenant_id)
);

-- Knowledge Base Documents
CREATE TABLE knowledge_base_documents (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  tenant_id       CHAR(36)      NOT NULL,
  title           VARCHAR(500)  NOT NULL,
  source_type     ENUM('text','file','url','faq') NOT NULL,
  source_url      VARCHAR(2000) NULL,
  file_path       VARCHAR(1000) NULL,
  raw_content     LONGTEXT      NOT NULL,
  status          ENUM('pending','indexing','indexed','error') NOT NULL DEFAULT 'pending',
  error_message   TEXT          NULL,
  chunk_count     INT           NOT NULL DEFAULT 0,
  indexed_at      TIMESTAMP     NULL,
  created_by      CHAR(36)      NULL,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP     NULL,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Pivot: Category <-> Knowledge Base Documents
CREATE TABLE category_knowledge_base (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  category_id     CHAR(36)      NOT NULL,
  document_id     CHAR(36)      NOT NULL,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  FOREIGN KEY (document_id) REFERENCES knowledge_base_documents(id) ON DELETE CASCADE,
  UNIQUE KEY uq_cat_doc (category_id, document_id)
);

-- Embedding Chunks (Vector Store fallback di MySQL)
CREATE TABLE knowledge_base_chunks (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  document_id     CHAR(36)      NOT NULL,
  tenant_id       CHAR(36)      NOT NULL,
  chunk_index     INT           NOT NULL,
  content         TEXT          NOT NULL,
  token_count     INT           NOT NULL DEFAULT 0,
  embedding       JSON          NOT NULL,   -- float array, atau gunakan VECTOR type jika MySQL 9+
  metadata        JSON,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (document_id) REFERENCES knowledge_base_documents(id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id)   REFERENCES tenants(id),
  INDEX idx_chunk_document (document_id),
  INDEX idx_chunk_tenant   (tenant_id)
);

-- Conversation Sessions (satu session = satu window chat customer)
CREATE TABLE conversations (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  tenant_id       CHAR(36)      NOT NULL,
  category_id     CHAR(36)      NULL,
  session_token   VARCHAR(128)  NOT NULL UNIQUE,
  customer_id     VARCHAR(255)  NULL,       -- anonymous ID atau provided by host
  customer_meta   JSON          NULL,       -- { ip, userAgent, url, referrer }
  status          ENUM('active','closed','idle') NOT NULL DEFAULT 'active',
  source          ENUM('web','mobile','api') NOT NULL DEFAULT 'web',
  started_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_activity   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  closed_at       TIMESTAMP     NULL,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id)   REFERENCES tenants(id),
  FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_conv_tenant  (tenant_id),
  INDEX idx_conv_session (session_token)
);

-- Messages
CREATE TABLE messages (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  conversation_id CHAR(36)      NOT NULL,
  role            ENUM('user','assistant','system') NOT NULL,
  content         TEXT          NOT NULL,
  category_id     CHAR(36)      NULL,       -- kategori saat pesan dikirim
  agent_id        CHAR(36)      NULL,       -- agent yang menjawab
  meta            JSON          NULL,       -- { tokens_used, latency_ms, switch_reason, ... }
  is_switched     TINYINT(1)    NOT NULL DEFAULT 0,  -- flag: pesan ini trigger category switch
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id)     REFERENCES categories(id),
  FOREIGN KEY (agent_id)        REFERENCES agents(id),
  INDEX idx_msg_conv (conversation_id),
  INDEX idx_msg_created (created_at)
);

-- Category Switch Log (audit trail auto-switch)
CREATE TABLE category_switch_logs (
  id                  CHAR(36)  PRIMARY KEY DEFAULT (UUID()),
  conversation_id     CHAR(36)  NOT NULL,
  message_id          CHAR(36)  NOT NULL,
  from_category_id    CHAR(36)  NULL,
  to_category_id      CHAR(36)  NOT NULL,
  trigger_text        TEXT      NOT NULL,
  confidence_score    FLOAT     NULL,
  switched_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id)  REFERENCES conversations(id),
  FOREIGN KEY (message_id)       REFERENCES messages(id),
  FOREIGN KEY (from_category_id) REFERENCES categories(id),
  FOREIGN KEY (to_category_id)   REFERENCES categories(id)
);

-- Aggregated daily stats (pre-computed, populated by cron/job)
CREATE TABLE conversation_stats_daily (
  id                    CHAR(36)   PRIMARY KEY DEFAULT (UUID()),
  tenant_id             CHAR(36)   NOT NULL,
  stat_date             DATE       NOT NULL,
  total_conversations   INT        NOT NULL DEFAULT 0,
  total_messages        INT        NOT NULL DEFAULT 0,
  avg_messages_per_conv FLOAT      NOT NULL DEFAULT 0,
  avg_response_time_ms  FLOAT      NOT NULL DEFAULT 0,
  total_switches        INT        NOT NULL DEFAULT 0,
  by_category           JSON,      -- { category_id: { convs, msgs } }
  by_source             JSON,      -- { web: N, mobile: N }
  created_at            TIMESTAMP  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP  NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_stats_tenant_date (tenant_id, stat_date),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);
```

---

## 6. Feature Specifications

---

### 6.1 Autentikasi & Multi-Tenant

#### 6.1.1 Deskripsi

Sistem mendukung multi-tenant. Setiap tenant memiliki `embed_token` unik yang digunakan untuk autentikasi widget chat. Admin login via form, customer tidak perlu login.

#### 6.1.2 Acceptance Criteria

- [ ] Admin dapat login dengan email + password
- [ ] Session admin menggunakan HTTP-only cookie (durasi 8 jam, refresh otomatis)
- [ ] Widget chat menggunakan `embed_token` dari query param atau attribute HTML untuk identifikasi tenant
- [ ] Widget membuat `session_token` baru (UUID v4) di localStorage dan mengirim ke server saat init
- [ ] API endpoint yang membutuhkan auth admin mengembalikan `401` jika tidak ada session
- [ ] API endpoint widget hanya membutuhkan `embed_token` valid (tidak perlu user auth)
- [ ] Rate limiting per `embed_token`: max 60 request/menit per IP

#### 6.1.3 Endpoint Auth

```
POST /api/auth/login          → { token, user }
POST /api/auth/logout
GET  /api/auth/me             → { user, tenant }
POST /api/auth/refresh
```

---

### 6.2 Kategori Chat

#### 6.2.1 Deskripsi

Kategori adalah pengelompokan topik percakapan. Setiap kategori memiliki satu AI agent aktif dan satu set knowledge base. Customer memilih kategori di awal percakapan. Kategori tampil sebagai grid card di widget.

#### 6.2.2 Acceptance Criteria — Admin

- [ ] Admin dapat membuat, mengedit, menonaktifkan kategori
- [ ] Setiap kategori wajib memiliki: nama, slug (auto-generate dari nama), deskripsi
- [ ] Admin dapat mengatur: icon (pilih dari set lucide-icons atau upload), warna hex, urutan tampil
- [ ] Admin dapat assign satu agent aktif ke kategori
- [ ] Admin dapat assign multiple knowledge base document ke satu kategori
- [ ] Admin dapat mengatur `system_prompt` override per kategori
- [ ] Kategori yang di-nonaktifkan tidak tampil di widget
- [ ] Minimum 1 kategori aktif harus ada agar widget bisa digunakan

#### 6.2.3 Acceptance Criteria — Widget (Customer)

- [ ] Widget menampilkan daftar kategori aktif sebagai card grid saat percakapan baru dibuka
- [ ] Setiap card menampilkan: icon, nama, deskripsi singkat
- [ ] Customer memilih satu kategori untuk memulai chat
- [ ] Setelah memilih kategori, header widget menampilkan nama kategori aktif
- [ ] Customer dapat melihat kategori aktif saat ini di header widget

#### 6.2.4 API Endpoints

```
GET    /api/categories                 → list kategori (admin: semua, embed: aktif saja)
POST   /api/categories                 → buat kategori baru
GET    /api/categories/:id             → detail kategori
PUT    /api/categories/:id             → update kategori
DELETE /api/categories/:id             → soft delete
PATCH  /api/categories/:id/toggle      → aktif/nonaktif
PUT    /api/categories/:id/sort        → update sort_order
GET    /api/categories/:id/documents   → list KB dokumen dalam kategori
POST   /api/categories/:id/documents   → assign dokumen ke kategori
DELETE /api/categories/:id/documents/:docId → unassign dokumen
```

#### 6.2.5 Validasi

| Field         | Validasi                                      |
| ------------- | --------------------------------------------- |
| `name`        | Required, string, 3–100 karakter              |
| `slug`        | Required, unique per tenant, `/^[a-z0-9-]+$/` |
| `description` | Optional, max 500 karakter                    |
| `color`       | Optional, valid hex color `#RRGGBB`           |
| `agent_id`    | Optional, harus ada di tenant yang sama       |
| `sort_order`  | Integer >= 0                                  |

---

### 6.3 Knowledge Base

#### 6.3.1 Deskripsi

Knowledge Base (KB) adalah kumpulan dokumen yang menjadi sumber jawaban AI. Dokumen dipecah menjadi chunks, di-embed, dan disimpan sebagai vector untuk semantic search. Retrieval dilakukan saat agent menerima pertanyaan customer.

#### 6.3.2 Jenis Sumber Dokumen

| Tipe   | Deskripsi                   | Format                        |
| ------ | --------------------------- | ----------------------------- |
| `text` | Input teks langsung di form | Plain text / Markdown         |
| `file` | Upload file                 | .pdf, .docx, .txt, .md, .csv  |
| `url`  | Scrape URL halaman web      | HTTP/HTTPS URL                |
| `faq`  | Input pasangan Q&A          | Array of { question, answer } |

#### 6.3.3 Acceptance Criteria — Upload & Indexing

- [ ] Admin dapat membuat dokumen dengan semua tipe sumber di atas
- [ ] Setelah dokumen disimpan, job indexing otomatis masuk ke BullMQ queue
- [ ] Status indexing terlihat di daftar dokumen: `pending → indexing → indexed / error`
- [ ] Indexing process: ekstrak teks → chunking (max 512 token/chunk, overlap 50 token) → generate embedding → simpan ke `knowledge_base_chunks`
- [ ] Chunking menggunakan `RecursiveCharacterTextSplitter` dari LangChain
- [ ] Embedding model mengikuti konfigurasi agent yang di-assign ke kategori (default: `text-embedding-3-small`)
- [ ] Jika indexing gagal, simpan error message, admin dapat retry
- [ ] Upload file: max 10MB per file, validasi MIME type di server
- [ ] URL scraping: timeout 30 detik, sanitasi HTML (hapus nav/footer/script)
- [ ] Admin dapat melihat preview chunks setelah indexing selesai
- [ ] Admin dapat menghapus dokumen (cascade hapus chunks)
- [ ] Admin dapat mengedit dokumen (trigger re-indexing)

#### 6.3.4 Acceptance Criteria — Retrieval

- [ ] Saat agent menerima pesan, sistem melakukan similarity search ke chunks yang di-assign ke kategori aktif
- [ ] Retrieval mengambil top-K chunks (default K=5, dapat dikonfigurasi per kategori)
- [ ] Hasil retrieval dimasukkan ke context prompt agent sebagai `CONTEXT` block
- [ ] Similarity threshold minimum: 0.7 (cosine similarity), chunks di bawah threshold diabaikan
- [ ] Jika tidak ada chunk yang relevan, agent tetap menjawab (fallback ke general knowledge, dengan disclaimer)

#### 6.3.5 API Endpoints

```
GET    /api/knowledge-base                    → list semua dokumen
POST   /api/knowledge-base                    → buat dokumen baru
GET    /api/knowledge-base/:id                → detail dokumen
PUT    /api/knowledge-base/:id                → update dokumen
DELETE /api/knowledge-base/:id                → hapus dokumen
POST   /api/knowledge-base/:id/reindex        → trigger re-index
GET    /api/knowledge-base/:id/chunks         → preview chunks
GET    /api/knowledge-base/stats              → statistik total dokumen, chunks
```

#### 6.3.6 Job Queue Spec (BullMQ)

```
Queue Name: "kb-indexing"

Job Payload:
{
  documentId: string,
  tenantId: string,
  priority: number  // 1=normal, 5=re-index
}

Job Steps:
1. Update status = 'indexing'
2. Extract raw text from source
3. Split into chunks
4. Generate embeddings (batch, max 100 chunks per API call)
5. Save chunks to database (upsert)
6. Update document: status='indexed', chunk_count, indexed_at
7. On error: status='error', error_message

Retry: 3x dengan exponential backoff (2s, 8s, 32s)
Concurrency: 3 workers paralel
```

---

### 6.4 Agent Management

#### 6.4.1 Deskripsi

Agent adalah konfigurasi AI yang dapat dipilih secara dinamis per kategori. Admin mengkonfigurasi provider AI, model, API credentials, dan parameter LangChain. Credentials dienkripsi sebelum disimpan ke database.

#### 6.4.2 Provider AI yang Didukung (v1.0)

| Provider  | Model Contoh                       | Auth                         |
| --------- | ---------------------------------- | ---------------------------- |
| OpenAI    | gpt-4o, gpt-4o-mini, gpt-3.5-turbo | API Key + Org ID (optional)  |
| Anthropic | claude-3-5-sonnet, claude-3-haiku  | API Key                      |
| Google    | gemini-1.5-pro, gemini-1.5-flash   | API Key atau Service Account |
| Groq      | llama-3.1-70b, mixtral-8x7b        | API Key                      |
| Ollama    | llama3, mistral, dll               | Base URL (self-hosted)       |
| Custom    | Sesuai kebutuhan                   | Base URL + API Key           |

#### 6.4.3 Acceptance Criteria

- [ ] Admin dapat membuat agent baru dengan pilih provider dari dropdown
- [ ] Form credentials berubah secara dinamis sesuai provider yang dipilih
- [ ] Credentials dienkripsi dengan AES-256 sebelum disimpan (gunakan env variable `ENCRYPTION_KEY` sebagai secret)
- [ ] Credentials tidak pernah dikirim ke frontend setelah tersimpan (response API menghilangkan field `credentials`)
- [ ] Admin dapat mengatur: `temperature` (0–2), `max_tokens` (1–8192), `top_p` (0–1)
- [ ] Admin dapat mengatur `system_prompt` global agent (dapat di-override per kategori)
- [ ] Admin dapat test koneksi agent sebelum menyimpan (endpoint test-connection)
- [ ] Test koneksi mengirim pesan dummy "Hello" dan validasi respons diterima
- [ ] Agent yang digunakan oleh kategori aktif tidak dapat dihapus
- [ ] Admin dapat menduplikasi konfigurasi agent
- [ ] Daftar model tersedia dapat di-refresh dari provider (endpoint fetch-models)

#### 6.4.4 LangChain Agent Factory Spec

```
AgentFactory.create(agentConfig, categoryConfig):
  1. Inisialisasi LLM dari provider (OpenAI/Anthropic/Google/Groq/Ollama)
  2. Setup retriever dari knowledge base chunks (kategori aktif)
  3. Build ConversationalRetrievalChain:
     - llm: LLM instance
     - retriever: VectorStoreRetriever
     - memory: BufferWindowMemory (window = 10 pesan terakhir)
     - combineDocsChain: StuffDocumentsChain
     - questionGeneratorChain: untuk rephrase pertanyaan
  4. Inject system prompt:
     - Base system prompt dari agent config
     - Override dari category config (jika ada)
     - Instruksi format respons (JSON mode untuk category router)
  5. Return chain yang siap digunakan

Chain Memory:
  - Disimpan per conversation_id di Redis (TTL 2 jam)
  - Key: "chat:memory:{conversationId}"
  - Serialized sebagai JSON array of { role, content }
```

#### 6.4.5 API Endpoints

```
GET    /api/agents                        → list agents
POST   /api/agents                        → buat agent
GET    /api/agents/:id                    → detail (credentials di-redact)
PUT    /api/agents/:id                    → update agent
DELETE /api/agents/:id                    → soft delete
POST   /api/agents/:id/test-connection    → test koneksi ke provider
GET    /api/agents/:id/fetch-models       → ambil daftar model dari provider
POST   /api/agents/:id/duplicate          → duplikasi agent
```

#### 6.4.6 Validasi & Security Agent Config

| Field                | Validasi                                         |
| -------------------- | ------------------------------------------------ |
| `name`               | Required, 3–100 karakter                         |
| `provider`           | Required, enum                                   |
| `model`              | Required, string                                 |
| `credentials.apiKey` | Required kecuali Ollama, enkripsi sebelum simpan |
| `temperature`        | Float 0.0–2.0                                    |
| `max_tokens`         | Integer 1–8192                                   |
| `system_prompt`      | Max 4000 karakter                                |

---

### 6.5 Chat Engine & Conversation Flow

#### 6.5.1 Customer Journey Flow

```
[MULAI]
    │
    ▼
Widget Load (embed.js diload)
    │
    ├─ Buka chat window ──► Tampilkan daftar kategori aktif
    │
    ▼
Customer pilih kategori
    │
    ▼
POST /api/chat/start
  → buat conversation baru
  → buat session_token
  → tampilkan welcome message dari agent
    │
    ▼
Customer kirim pesan
    │
    ▼
POST /api/chat/message
  → simpan pesan customer ke DB (role: user)
  → cek: apakah in-topic? (Category Router)
         │
    ┌────┴─────┐
    │ IN-TOPIC │          → lanjut ke KB Retrieval
    └──────────┘
         │
    ┌────┴──────────┐
    │ OUT-OF-TOPIC  │     → Auto Category Switch (lihat 6.6)
    └───────────────┘
         │
         ▼
KB Retrieval (top-K chunks dari kategori aktif)
         │
         ▼
LangChain Agent generate respons
         │
         ▼
Stream respons ke widget via SSE
         │
         ▼
Simpan pesan agent ke DB (role: assistant)
         │
         ▼
Update conversation stats
    │
    ▼
[Customer kirim pesan lagi / Tutup widget]
```

#### 6.5.2 Acceptance Criteria — Chat Engine

- [ ] `POST /api/chat/start` membuat conversation baru, mengembalikan `conversationId` dan `sessionToken`
- [ ] `sessionToken` disimpan di localStorage widget dengan key `chatbot_session_{tenantSlug}`
- [ ] Jika `sessionToken` sudah ada di localStorage, widget resume conversation lama (tampilkan history pesan)
- [ ] History pesan di-load max 50 pesan terakhir saat resume
- [ ] Respons AI di-stream via SSE (`GET /api/chat/stream/:conversationId`)
- [ ] Format SSE: `data: {"type":"chunk","content":"..."}` setiap token, diakhiri `data: {"type":"done"}`
- [ ] Jika SSE tidak didukung (fallback), gunakan polling `/api/chat/messages/:conversationId?after=messageId`
- [ ] Conversation idle selama 30 menit otomatis di-close (cron job setiap 5 menit)
- [ ] Timeout respons AI: 60 detik, setelah itu kirim error message ke customer
- [ ] Pesan customer di-sanitasi (strip HTML/script injection)
- [ ] Panjang pesan customer max: 2000 karakter

#### 6.5.3 API Endpoints Chat

```
POST /api/chat/start
  Body: { embedToken, categoryId, customerMeta? }
  Response: { conversationId, sessionToken, welcomeMessage, categoryInfo }

POST /api/chat/message
  Body: { sessionToken, conversationId, content }
  Response: { messageId, status: "processing" }

GET  /api/chat/stream/:conversationId
  Headers: { Authorization: "Bearer {sessionToken}" }
  Response: SSE stream

GET  /api/chat/messages/:conversationId
  Query: { after?: messageId, limit?: number }
  Response: { messages: [], hasMore: boolean }

POST /api/chat/end
  Body: { sessionToken, conversationId }
  Response: { status: "closed" }

GET  /api/embed/init
  Query: { token: embedToken }
  Response: { tenant info, categories, widget settings }
```

#### 6.5.4 Welcome Message Logic

```
Saat conversation dimulai, agent generate welcome message dengan prompt:
"Kamu adalah asisten [nama bot] untuk kategori [nama kategori].
Berikan pesan pembuka singkat (1-2 kalimat) yang ramah dan
informasikan bahwa kamu siap membantu topik [deskripsi kategori].
Jangan terlalu panjang."
```

---

### 6.6 Auto Category Switch (Out-of-Topic Handling)

#### 6.6.1 Deskripsi

Ketika customer mengirim pesan yang tidak relevan dengan kategori aktif, sistem secara otomatis mendeteksi kategori yang paling relevan dan berpindah ke kategori tersebut. Proses ini transparan dan ditampilkan sebagai notifikasi di widget.

#### 6.6.2 Category Router Algorithm

```
CategoryRouter.route(userMessage, currentCategoryId, allCategories):

STEP 1 — Relevance Check (fast)
  Prompt ke LLM (model ringan, misal gpt-4o-mini):
  """
  Kamu adalah kategori router. Diberikan pesan user dan kategori saat ini,
  tentukan apakah pesan ini relevan dengan kategori saat ini.

  Kategori saat ini: {currentCategory.name} — {currentCategory.description}

  Pesan user: "{userMessage}"

  Jawab HANYA dengan JSON: { "inTopic": true/false, "confidence": 0.0-1.0 }
  """

  Jika inTopic=true AND confidence >= 0.7 → proses normal (tidak switch)
  Jika inTopic=false OR confidence < 0.7 → lanjut ke STEP 2

STEP 2 — Category Matching
  Prompt ke LLM:
  """
  Diberikan pesan user dan daftar kategori, tentukan kategori yang paling relevan.

  Pesan user: "{userMessage}"

  Daftar kategori:
  {categories.map(c => `- id: ${c.id}, nama: ${c.name}, deskripsi: ${c.description}`).join('\n')}

  Jawab HANYA dengan JSON:
  {
    "matchedCategoryId": "...",
    "confidence": 0.0-1.0,
    "reason": "penjelasan singkat kenapa kategori ini dipilih"
  }
  Jika tidak ada yang cocok, gunakan matchedCategoryId: null
  """

STEP 3 — Switch Decision
  Jika confidence >= 0.65 AND matchedCategoryId != currentCategoryId:
    → Lakukan category switch
    → Log ke category_switch_logs
    → Kirim notifikasi switch ke widget
    → Lanjutkan proses pesan dengan kategori baru

  Jika matchedCategoryId = null OR confidence < 0.65:
    → Tetap di kategori saat ini
    → Agent menjawab dengan disclaimer bahwa topik mungkin di luar cakupannya
    → Tampilkan pilihan kategori sebagai suggestion
```

#### 6.6.3 Acceptance Criteria

- [ ] Category router berjalan sebelum KB retrieval, bukan setelah
- [ ] Notifikasi switch ditampilkan di widget: "Saya akan alihkan kamu ke kategori **[Nama Kategori]** yang lebih sesuai." sebagai system message (warna berbeda dari pesan biasa)
- [ ] Setelah switch, agent menggunakan KB dan konfigurasi dari kategori baru
- [ ] Header widget diupdate menampilkan nama kategori baru
- [ ] Switch log disimpan dengan: from_category, to_category, pesan trigger, confidence score
- [ ] Customer dapat melihat tombol "Kembali ke kategori sebelumnya" setelah switch (opsional, konfigurasi per tenant)
- [ ] Max 3 kali switch per conversation untuk mencegah loop
- [ ] Jika tidak ada kategori yang cocok, agent tetap menjawab dengan disclaimer

---

### 6.7 Dashboard & Statistik

#### 6.7.1 Deskripsi

Dashboard admin menampilkan statistik percakapan dalam bentuk grafik dan tabel. Data di-refresh setiap 5 menit untuk near-realtime, dan ada view harian/mingguan/bulanan.

#### 6.7.2 Metrics yang Ditampilkan

**Overview Cards (Top of Dashboard)**

| Metric                    | Deskripsi                            | Periode                     |
| ------------------------- | ------------------------------------ | --------------------------- |
| Total Conversations       | Jumlah sesi chat                     | Hari ini / 7 hari / 30 hari |
| Total Messages            | Jumlah pesan total                   | Hari ini / 7 hari / 30 hari |
| Avg Messages/Conversation | Rata-rata panjang percakapan         | Hari ini / 7 hari / 30 hari |
| Avg Response Time         | Rata-rata waktu respons AI (ms)      | Hari ini / 7 hari / 30 hari |
| Active Now                | Conversation sedang aktif (realtime) | Live                        |
| Total Category Switches   | Berapa kali switch kategori terjadi  | Hari ini / 7 hari / 30 hari |

**Charts**

| Chart                     | Tipe            | Sumbu X    | Sumbu Y                    |
| ------------------------- | --------------- | ---------- | -------------------------- |
| Conversation Trend        | Line chart      | Tanggal    | Jumlah conversations       |
| Message Volume            | Bar chart       | Tanggal    | Jumlah messages            |
| Conversations by Category | Pie/Donut chart | —          | % per kategori             |
| Response Time Trend       | Line chart      | Tanggal    | Avg latency (ms)           |
| Category Switches         | Bar chart       | Kategori   | Jumlah switch masuk/keluar |
| Traffic by Source         | Bar chart       | Web/Mobile | Jumlah conversations       |
| Hourly Distribution       | Heatmap / bar   | Jam (0–23) | Volume chat                |

**Tabel Detail**

- Daftar conversations hari ini (bisa filter per kategori, status, source)
- Daftar conversations: ID, waktu mulai, kategori, jumlah pesan, durasi, status
- Klik conversation → lihat full transcript

#### 6.7.3 Acceptance Criteria

- [ ] Dashboard memiliki date range picker (Today, Last 7 Days, Last 30 Days, Custom)
- [ ] Semua charts menggunakan library Chart.js atau Recharts (via vue wrapper)
- [ ] Data overview cards di-refresh otomatis setiap 30 detik
- [ ] Charts di-refresh setiap 5 menit atau manual dengan tombol refresh
- [ ] Admin dapat filter semua charts per kategori
- [ ] Tabel conversations dapat di-export sebagai CSV
- [ ] Transcript percakapan dapat dilihat modal detail
- [ ] Pagination pada tabel conversations: 25 per halaman
- [ ] Loading skeleton ditampilkan saat data belum tersedia

#### 6.7.4 API Endpoints Dashboard

```
GET /api/dashboard/overview
  Query: { startDate, endDate, categoryId? }
  Response: { totalConversations, totalMessages, avgMessages, avgResponseTime, activeNow, totalSwitches }

GET /api/dashboard/charts/conversations
  Query: { startDate, endDate, groupBy: 'day'|'hour', categoryId? }
  Response: { data: [{ date, count }] }

GET /api/dashboard/charts/categories
  Query: { startDate, endDate }
  Response: { data: [{ categoryId, name, count, percentage }] }

GET /api/dashboard/charts/response-time
  Query: { startDate, endDate, categoryId? }
  Response: { data: [{ date, avgMs }] }

GET /api/dashboard/charts/switches
  Query: { startDate, endDate }
  Response: { data: [{ categoryId, name, switchIn, switchOut }] }

GET /api/dashboard/conversations
  Query: { page, limit, categoryId?, status?, source?, startDate?, endDate? }
  Response: { data: [...], total, page, totalPages }

GET /api/dashboard/conversations/:id/transcript
  Response: { conversation, messages: [] }

GET /api/dashboard/export/conversations
  Query: { startDate, endDate, categoryId?, format: 'csv' }
  Response: CSV file download
```

---

### 6.8 Integrasi Web (Tag Script)

#### 6.8.1 Deskripsi

Customer (pemilik website) meng-embed chatbot ke website mereka hanya dengan menambahkan satu tag `<script>` ke HTML mereka. Script otomatis menginjeksi widget chat di pojok kanan bawah halaman.

#### 6.8.2 Tag Script yang Diberikan ke Customer

```html
<!-- Letakkan sebelum </body> -->
<script
  src="https://[domain-chatbot]/embed.js"
  data-token="EMBED_TOKEN_DISINI"
  data-position="bottom-right"
  data-primary-color="#2563EB"
  data-bot-name="Customer Support"
  defer
></script>
```

#### 6.8.3 Behavior embed.js

```
1. Script diload oleh browser customer
2. Baca attribute: data-token, data-position, data-primary-color, data-bot-name
3. Inject CSS styles ke <head> (styling widget)
4. Inject widget HTML ke <body>:
   - Toggle button (icon chat, pojok kanan bawah, fixed position)
   - Chat window (iframe yang load /embed/widget?token=xxx)
5. Toggle button onclick: tampilkan/sembunyikan chat window (slide up animation)
6. Kirim event postMessage antara iframe dan parent window untuk:
   - Resize iframe saat chat terbuka/tutup
   - Notifikasi badge (unread count)
   - Close button dari dalam iframe
7. Unread badge: tampilkan badge merah dengan angka di toggle button jika ada pesan baru
8. Chat window adalah iframe → tidak ada conflict CSS/JS dengan website host
```

#### 6.8.4 Chat Window (iframe content)

```
Route: /embed/widget?token=:embedToken

Ini adalah halaman Nuxt yang berjalan di dalam iframe:
- Load konfigurasi tenant dari GET /api/embed/init?token=...
- Tampilkan kategori picker → conversation UI
- Semua state disimpan di localStorage (keyed by token)
- Komunikasi ke parent window via postMessage
- Responsive: default 380px x 600px
```

#### 6.8.5 Acceptance Criteria

- [ ] `embed.js` ukuran < 20KB (minified + gzipped)
- [ ] Script tidak memblokir load halaman host (async/defer)
- [ ] Tidak ada konflik CSS/JS dengan halaman host (semua style di-scope ke shadow DOM atau iframe)
- [ ] Widget berfungsi di browser: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- [ ] Widget responsive: di mobile (< 768px), chat window menjadi fullscreen
- [ ] Toggle button position: `bottom-right` (default), `bottom-left` (konfigurasi)
- [ ] Konfigurasi warna, nama bot, posisi dapat diset via `data-*` attribute ATAU via Admin Dashboard (dashboard override attribute)
- [ ] Script dapat diload di website dengan CSP (Content Security Policy) — perlu whitelist domain
- [ ] Chat window tetap ter-retain (tidak reset) saat customer navigasi ke halaman lain (SPA-friendly via localStorage)
- [ ] Admin dashboard menampilkan snippet kode yang siap copy-paste

#### 6.8.6 postMessage Protocol

```javascript
// Parent → iframe
{ type: 'CHATBOT_OPEN' }
{ type: 'CHATBOT_CLOSE' }
{ type: 'CHATBOT_SET_USER', payload: { customerId, meta } }

// iframe → Parent
{ type: 'CHATBOT_READY' }
{ type: 'CHATBOT_RESIZE', payload: { height } }
{ type: 'CHATBOT_UNREAD', payload: { count } }
{ type: 'CHATBOT_CLOSE_REQUEST' }
```

---

### 6.9 Integrasi Mobile (WebView)

#### 6.8.1 Deskripsi

Untuk aplikasi mobile (React Native, Flutter, native Android/iOS), chatbot diintegrasikan via WebView yang me-load halaman widget yang sama dengan web embed.

#### 6.9.2 URL yang Dimuat di WebView

```
https://[domain-chatbot]/embed/mobile?token=EMBED_TOKEN&customerId=USER_ID&source=mobile
```

#### 6.9.3 Acceptance Criteria

- [ ] Halaman `/embed/mobile` dioptimasi untuk mobile (tidak ada widget toggle button, langsung tampilkan chat)
- [ ] Halaman mobile tidak memiliki browser chrome (fullscreen layout)
- [ ] Auto-scroll ke pesan terbaru berfungsi di WebView
- [ ] Virtual keyboard push layout ke atas (tidak menutupi input box)
- [ ] Halaman menggunakan `viewport` meta tag: `width=device-width, initial-scale=1, maximum-scale=1`
- [ ] Font size minimum 16px untuk input (mencegah zoom otomatis iOS Safari)
- [ ] JavaScript Bridge: WebView dapat inject `customerId` dan `customerMeta` via postMessage atau URL param
- [ ] Tidak ada external redirect (link dalam pesan dibuka via in-app browser / `target="_blank"` disabled)
- [ ] Support Android WebView 5.0+ dan iOS WKWebView iOS 13+
- [ ] Koneksi SSE berfungsi di WebView (test di kedua platform)

#### 6.9.4 JavaScript Bridge (Opsional v1.0)

```javascript
// App mobile dapat inject ini ke WebView setelah load:
window.ChatbotBridge = {
  setUser: (userId, meta) => {
    /* ... */
  },
  getConversationId: () => conversationId,
  onNewMessage: callback => {
    /* ... */
  },
};
```

---

## 7. API Contract

### 7.1 Format Request & Response Standard

```
Base URL: /api/v1/*
Content-Type: application/json

Auth Header (Admin): Cookie: session_token=xxx
Auth Header (Widget): X-Embed-Token: {embedToken}
                       X-Session-Token: {sessionToken}

Response Sukses:
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "total": 100 }  // hanya untuk list endpoint
}

Response Error:
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Nama kategori wajib diisi",
    "fields": { "name": "Required" }  // hanya untuk validasi error
  }
}
```

### 7.2 HTTP Status Codes

| Code | Kondisi                                                    |
| ---- | ---------------------------------------------------------- |
| 200  | OK — GET, PUT, PATCH berhasil                              |
| 201  | Created — POST berhasil buat resource                      |
| 204  | No Content — DELETE berhasil                               |
| 400  | Bad Request — validasi gagal, format salah                 |
| 401  | Unauthorized — tidak ada / invalid session/token           |
| 403  | Forbidden — tidak punya akses (role tidak cukup)           |
| 404  | Not Found — resource tidak ada                             |
| 409  | Conflict — duplicate (misal slug sudah ada)                |
| 422  | Unprocessable Entity — data valid tapi tidak bisa diproses |
| 429  | Too Many Requests — rate limit tercapai                    |
| 500  | Internal Server Error                                      |
| 503  | Service Unavailable — AI provider down                     |

### 7.3 Error Codes

```
VALIDATION_ERROR        — Input tidak valid
AUTH_REQUIRED           — Perlu login
FORBIDDEN               — Tidak punya akses
NOT_FOUND               — Resource tidak ditemukan
DUPLICATE_SLUG          — Slug sudah digunakan
EMBED_TOKEN_INVALID     — Token embed tidak valid / expired
SESSION_EXPIRED         — Sesi customer expired
AI_PROVIDER_ERROR       — Error dari AI provider (upstream)
AI_TIMEOUT              — Respons AI terlalu lama
KB_INDEXING_FAILED      — Gagal index dokumen
MAX_SWITCHES_REACHED    — Sudah mencapai limit switch kategori
```

---

## 8. UI/UX Specifications

### 8.1 Admin Panel

#### 8.1.1 Layout

```
┌─────────────────────────────────────────────────────────┐
│  Sidebar (240px)        │  Main Content Area             │
│  ─────────────────      │  ─────────────────────────     │
│  Logo + Tenant Name     │  [Page Title]                  │
│                         │                                │
│  > Dashboard            │  [Content]                     │
│  > Kategori Chat        │                                │
│  > Knowledge Base       │                                │
│  > Agents               │                                │
│  > Integrasi            │                                │
│  ─────────────────      │                                │
│  > Pengaturan           │                                │
│  > Logout               │                                │
└─────────────────────────────────────────────────────────┘
```

#### 8.1.2 shadcn-vue Components yang Digunakan

| Halaman             | Components                                                                           |
| ------------------- | ------------------------------------------------------------------------------------ |
| Login               | Card, Form, Input, Button, Alert                                                     |
| Dashboard           | Card, Tabs, Select (date range), Badge                                               |
| Kategori List       | DataTable, Badge, Button, Dialog, DropdownMenu                                       |
| Kategori Form       | Dialog, Form, Input, Textarea, Select, ColorPicker, Switch, Command (agent selector) |
| Knowledge Base List | DataTable, Badge, Progress, Button, Tabs                                             |
| KB Form             | Dialog, Form, Input, Textarea, FileUpload, RadioGroup                                |
| Agent List          | DataTable, Badge, Button, Dialog                                                     |
| Agent Form          | Dialog, Form, Input, Select, Textarea, Slider, Sheet                                 |
| Chat Transcript     | Sheet, ScrollArea, Avatar, Badge                                                     |
| Integrasi           | Card, Code (custom), Button (copy)                                                   |

#### 8.1.3 Halaman per Fitur

**Dashboard:** `/admin/dashboard`

- 4 metric cards di atas
- 2 line charts (conversations trend, response time)
- 1 donut chart (per kategori)
- 1 bar chart (switches)
- Tabel conversations terbaru dengan pagination

**Kategori:** `/admin/categories`

- List view dengan cards/grid
- CRUD via dialog/modal
- Reorder dengan drag-drop (vue-draggable)
- Tab untuk assign knowledge base & agent per kategori

**Knowledge Base:** `/admin/knowledge-base`

- Tabs: Semua Dokumen | Per Kategori
- Status badge (pending/indexing/indexed/error) dengan auto-refresh
- Upload drag-drop area
- Preview chunks via Sheet/Drawer

**Agents:** `/admin/agents`

- Card grid per agent
- Form dinamis sesuai provider
- Test connection button dengan spinner dan hasil
- Encryption indicator di field credentials

**Integrasi:** `/admin/integration`

- Tab Web: snippet kode yang bisa di-copy, preview konfigurasi widget
- Tab Mobile: URL dan panduan singkat WebView

### 8.2 Chat Widget

#### 8.2.1 Anatomi Widget

```
┌────────────────────────────┐
│ [Icon Kategori] Nama Bot  [X]│  ← Header (48px)
│ Kategori: Layanan Teknis  [↓]│  ← Subheader with category indicator
├────────────────────────────┤
│                            │
│  [System] Selamat datang!  │
│                            │
│             [User Bubble]  │
│  [Bot Bubble]              │
│                            │
│  [System] Berpindah ke     │  ← Category switch notification
│  kategori Penagihan        │
│                            │
│             [User Bubble]  │
│  [Bot Bubble] (streaming   │  ← Streaming indicator (animated dots)
│               ...)         │
│                            │
├────────────────────────────┤
│ [Input field...]     [Send]│  ← Input area
└────────────────────────────┘
```

#### 8.2.2 Category Picker (initial state)

```
┌────────────────────────────┐
│ 🤖 Customer Support     [X]│
│ Pilih topik percakapan     │
├────────────────────────────┤
│                            │
│  ┌──────────┐ ┌──────────┐ │
│  │ 🔧       │ │ 💳       │ │
│  │ Layanan  │ │ Penagihan│ │
│  │ Teknis   │ │          │ │
│  └──────────┘ └──────────┘ │
│                            │
│  ┌──────────┐ ┌──────────┐ │
│  │ 📦       │ │ ❓       │ │
│  │ Pengiri- │ │ Umum     │ │
│  │ man      │ │          │ │
│  └──────────┘ └──────────┘ │
│                            │
└────────────────────────────┘
```

#### 8.2.3 Widget Design Tokens

| Token                | Default   | Keterangan                                    |
| -------------------- | --------- | --------------------------------------------- |
| `--cb-primary`       | #2563EB   | Warna utama (override via data-primary-color) |
| `--cb-radius`        | 12px      | Border radius widget                          |
| `--cb-font`          | system-ui | Font family                                   |
| `--cb-widget-width`  | 380px     | Lebar widget di desktop                       |
| `--cb-widget-height` | 600px     | Tinggi widget di desktop                      |
| `--cb-z-index`       | 9999      | Z-index widget                                |

---

## 9. Non-Functional Requirements

### 9.1 Performance

| Requirement                  | Target                                 |
| ---------------------------- | -------------------------------------- |
| API response time (non-AI)   | < 200ms (P95)                          |
| AI first token latency (SSE) | < 2 detik (P90)                        |
| Widget load time (embed.js)  | < 500ms (cold load)                    |
| Widget first paint           | < 1 detik                              |
| KB indexing throughput       | Min 10 dokumen/menit                   |
| Concurrent conversations     | 200 concurrent per instance            |
| Database queries             | Semua query < 100ms, ada index pada FK |

### 9.2 Scalability

- Nuxt server dapat di-scale horizontal (stateless, session di Redis)
- BullMQ workers dapat di-scale terpisah dari main server
- Database: siapkan connection pooling (Drizzle + mysql2 pool, max 20 conn)
- Redis: mandatory untuk production (tidak boleh in-memory fallback)

### 9.3 Reliability

- AI provider timeout: 60 detik hard limit, dengan retry 1x
- Jika AI provider down: kembalikan friendly error message ke customer
- Jika Redis down: fallback ke stateless mode (tanpa memory window, degraded quality)
- Database fallback: tidak ada — DB adalah single point of truth
- Semua background jobs memiliki retry policy dengan dead letter queue

### 9.4 Accessibility

- Widget memenuhi WCAG 2.1 Level AA
- Keyboard navigable (tab order benar)
- Screen reader compatible (ARIA labels pada semua interactive elements)
- Color contrast ratio minimum 4.5:1
- Focus indicator terlihat jelas

---

## 10. Security Requirements

### 10.1 Data Security

| Requirement                          | Implementasi                                                     |
| ------------------------------------ | ---------------------------------------------------------------- |
| Credentials AI tersimpan terenkripsi | AES-256-GCM, key dari env variable `ENCRYPTION_KEY`              |
| Password user di-hash                | Bcrypt, cost factor 12                                           |
| Session token                        | HttpOnly cookie, Secure, SameSite=Lax                            |
| Embed token                          | Random 64-char hex, tidak pernah expire (dapat di-rotate manual) |
| Session token widget                 | UUID v4, stored di localStorage, 24 jam TTL                      |
| HTTPS only                           | Wajib di production (HSTS header)                                |
| SQL Injection                        | Drizzle ORM parameterized query (tidak boleh raw string concat)  |
| XSS                                  | Semua output di-escape, CSP header, DOMPurify untuk user input   |

### 10.2 API Security

- Rate limiting: 60 req/menit per IP untuk embed endpoint
- Rate limiting: 30 req/menit per user untuk admin endpoint
- Input validation: setiap field divalidasi di server (tidak trust client)
- File upload: validasi MIME type di server (bukan hanya extension), max 10MB
- CORS: whitelist domain yang boleh load embed.js (atau open jika ingin universal)

### 10.3 Audit & Logging

- Semua login attempts dicatat (berhasil dan gagal)
- Semua perubahan pada agents, categories, knowledge base dicatat (who, when, what)
- Category switch events dicatat di `category_switch_logs`
- Log level: ERROR dan WARN ke stderr, INFO ke stdout
- Tidak boleh log credentials (masking wajib)

---

## 11. Testing & QA Checkpoints

### 11.1 Unit Tests

| Area             | Yang Ditest                                         | Coverage Target |
| ---------------- | --------------------------------------------------- | --------------- |
| CategoryRouter   | Logic routing, edge case (no match, low confidence) | 90%             |
| AgentFactory     | Inisialisasi LLM per provider, chain building       | 85%             |
| KB Indexer       | Chunking, embedding batch, error handling           | 85%             |
| API Validators   | Semua request body validation                       | 95%             |
| Encryption utils | Encrypt/decrypt credentials                         | 100%            |

### 11.2 Integration Tests

- [ ] Full chat flow: start → message → stream → end
- [ ] Category switch flow: trigger out-of-topic → auto switch → continue chat
- [ ] KB indexing: upload → queue → indexed → retrieval mengambil correct chunks
- [ ] Agent test-connection: ke semua 5 provider
- [ ] Auth flow: login → session → protected route → logout

### 11.3 E2E Tests (Playwright)

- [ ] Admin login dan CRUD kategori
- [ ] Admin upload KB dokumen dan tunggu indexed
- [ ] Admin buat agent dan test connection
- [ ] Widget embed load di mock website
- [ ] Customer memilih kategori dan mengirim pesan, mendapat respons
- [ ] Auto category switch terdeteksi dan notifikasi muncul
- [ ] Widget resume conversation setelah refresh halaman

### 11.4 Performance Tests (K6)

- [ ] Load test: 200 concurrent chat sessions, 5 menit
- [ ] Stress test: ramp up ke 500 concurrent, monitor error rate
- [ ] Spike test: 0 → 300 → 0 dalam 30 detik

### 11.5 Security Tests

- [ ] Penetration test: SQL injection di semua input
- [ ] XSS test: inject script di pesan chat
- [ ] Auth bypass: akses admin endpoint tanpa cookie
- [ ] IDOR: akses resource tenant lain dengan valid session tenant A
- [ ] Rate limit: verifikasi rate limiting aktif

### 11.6 QA Checkpoints per Sprint

**Sprint 1 Checkpoint:**

- [ ] DB schema terbuat dan semua foreign key berfungsi
- [ ] Auth login/logout berfungsi
- [ ] CRUD kategori berfungsi di admin
- [ ] CRUD agent berfungsi (tanpa test connection)

**Sprint 2 Checkpoint:**

- [ ] Upload KB dokumen dan indexing berjalan
- [ ] Retrieval KB berfungsi (test via API)
- [ ] Agent test-connection berfungsi ke minimal 2 provider (OpenAI + Anthropic)
- [ ] Chat start dan message (non-streaming) berfungsi

**Sprint 3 Checkpoint:**

- [ ] SSE streaming berfungsi
- [ ] Category router berfungsi (unit test pass)
- [ ] Auto switch dengan notifikasi berfungsi end-to-end
- [ ] embed.js v1 diload di test HTML page

**Sprint 4 Checkpoint:**

- [ ] Dashboard dengan semua chart berfungsi
- [ ] Export CSV berfungsi
- [ ] Mobile WebView ditest di Android emulator dan iOS simulator
- [ ] Full E2E test suite pass

---

## 12. Deployment & DevOps

### 12.1 Environment Variables

```env
# App
NODE_ENV=production
NUXT_PUBLIC_APP_URL=https://chatbot.domain.com
NUXT_SECRET=random-32-char-string

# Database
DATABASE_URL=mysql://user:pass@host:3306/chatbot_db
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL=redis://host:6379

# Encryption (WAJIB, tidak boleh default)
ENCRYPTION_KEY=random-64-char-hex-string

# File Storage
UPLOAD_DIR=/var/chatbot/uploads
MAX_UPLOAD_SIZE_MB=10

# Optional: S3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_S3_REGION=

# Rate Limiting
RATE_LIMIT_EMBED_PER_MINUTE=60
RATE_LIMIT_ADMIN_PER_MINUTE=30

# AI Defaults (fallback jika agent tidak dikonfigurasi)
DEFAULT_EMBEDDING_PROVIDER=openai
DEFAULT_EMBEDDING_MODEL=text-embedding-3-small

# Category Router
CATEGORY_ROUTER_MODEL=gpt-4o-mini
CATEGORY_ROUTER_CONFIDENCE_THRESHOLD=0.65
MAX_CATEGORY_SWITCHES_PER_CONVERSATION=3
```

### 12.2 Docker Compose (Development)

```yaml
services:
  app:
    build: .
    ports: ['3000:3000']
    depends_on: [mysql, redis]
    env_file: .env

  mysql:
    image: mysql:8.0
    volumes: [mysql_data:/var/lib/mysql]
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: chatbot_db

  redis:
    image: redis:7-alpine
    ports: ['6379:6379']

  worker:
    build: .
    command: node server/workers/kb-indexer.mjs
    depends_on: [mysql, redis]
    env_file: .env
```

### 12.3 Production Checklist

- [ ] Environment variables terset di server/container
- [ ] Database migration dijalankan sebelum deploy
- [ ] Redis tersedia dan terkoneksi
- [ ] `ENCRYPTION_KEY` diset dan di-backup aman
- [ ] HTTPS/SSL dikonfigurasi (Let's Encrypt)
- [ ] CORS dikonfigurasi sesuai domain
- [ ] Rate limiting aktif
- [ ] Log monitoring terpasang (misal Sentry untuk error tracking)
- [ ] Health check endpoint tersedia: `GET /api/health`
- [ ] Worker process berjalan terpisah dari main app
- [ ] Backup database terjadwal (harian minimum)

### 12.4 Health Check Endpoint

```
GET /api/health
Response: {
  "status": "ok",
  "timestamp": "2026-05-04T00:00:00Z",
  "checks": {
    "database": "ok",
    "redis": "ok",
    "queue": "ok"
  }
}
```

---

## 13. Milestones & Sprint Plan

> Asumsi: 2 engineer (1 AI/backend, 1 frontend), sprint 2 minggu

### Sprint 1 — Foundation (Minggu 1–2)

| Task                                                 | Assignee | Estimasi |
| ---------------------------------------------------- | -------- | -------- |
| Setup Nuxt.js project, DB schema, Drizzle migrations | Backend  | 3 hari   |
| Auth sistem (login, session, role)                   | Backend  | 2 hari   |
| CRUD Kategori (API + Admin UI)                       | Full     | 3 hari   |
| CRUD Agent dengan form dinamis                       | Full     | 3 hari   |
| Setup Redis + BullMQ                                 | Backend  | 1 hari   |

**Deliverable:** Admin dapat login, buat kategori, buat agent (tanpa AI integration)

### Sprint 2 — AI Core (Minggu 3–4)

| Task                                         | Assignee | Estimasi |
| -------------------------------------------- | -------- | -------- |
| Knowledge Base upload, indexing pipeline     | Backend  | 4 hari   |
| LangChain Agent Factory (OpenAI + Anthropic) | AI Eng   | 4 hari   |
| KB Retrieval integration ke agent            | AI Eng   | 2 hari   |
| Chat start + message API (non-streaming)     | Backend  | 2 hari   |
| Admin KB UI (list, upload, status, preview)  | Frontend | 3 hari   |

**Deliverable:** Chat berfungsi end-to-end (non-streaming) dengan KB retrieval

### Sprint 3 — Chat Widget & Auto Switch (Minggu 5–6)

| Task                                            | Assignee | Estimasi |
| ----------------------------------------------- | -------- | -------- |
| SSE streaming implementation                    | Backend  | 2 hari   |
| Category Router algorithm                       | AI Eng   | 3 hari   |
| Auto switch + notifikasi di chat                | Full     | 2 hari   |
| embed.js widget (toggle button + iframe)        | Frontend | 3 hari   |
| Widget chat UI (category picker + conversation) | Frontend | 4 hari   |
| Groq + Google + Ollama provider support         | AI Eng   | 2 hari   |

**Deliverable:** Widget berjalan di test website, auto switch aktif

### Sprint 4 — Dashboard, Mobile & Polish (Minggu 7–8)

| Task                                 | Assignee | Estimasi |
| ------------------------------------ | -------- | -------- |
| Dashboard API (overview + charts)    | Backend  | 3 hari   |
| Dashboard UI (cards + semua charts)  | Frontend | 4 hari   |
| Conversation transcript viewer       | Frontend | 2 hari   |
| Export CSV                           | Backend  | 1 hari   |
| Mobile WebView optimization          | Frontend | 2 hari   |
| Integration page (snippet generator) | Frontend | 1 hari   |
| E2E tests (Playwright)               | QA       | 3 hari   |
| Performance testing (K6)             | Backend  | 2 hari   |
| Bug fix & polish                     | All      | 3 hari   |

**Deliverable:** Product-ready, semua fitur berfungsi, test suite pass

---

## 14. Glossary

| Term                    | Definisi                                                                |
| ----------------------- | ----------------------------------------------------------------------- |
| **Tenant**              | Bisnis/klien yang menggunakan platform ini                              |
| **Embed Token**         | Token unik per tenant untuk autentikasi widget                          |
| **Session Token**       | Token sementara per percakapan customer                                 |
| **Agent**               | Konfigurasi AI LLM yang dapat dipilih per kategori                      |
| **Knowledge Base (KB)** | Kumpulan dokumen yang menjadi sumber jawaban agent                      |
| **Chunk**               | Potongan kecil dari dokumen KB (maks 512 token)                         |
| **Embedding**           | Representasi vektor numerik dari teks (untuk similarity search)         |
| **Category Router**     | Komponen yang menentukan apakah pesan in-topic atau perlu switch        |
| **Category Switch**     | Perpindahan otomatis ke kategori yang lebih relevan                     |
| **SSE**                 | Server-Sent Events — protokol streaming satu arah dari server ke client |
| **LangChain**           | Framework JavaScript/Python untuk orchestrasi AI agent dan chain        |
| **BullMQ**              | Library job queue berbasis Redis untuk Node.js                          |
| **In-topic**            | Pesan customer relevan dengan kategori aktif                            |
| **Out-of-topic**        | Pesan customer tidak relevan dengan kategori aktif, trigger switch      |
| **Confidence Score**    | Nilai 0.0–1.0 yang menunjukkan keyakinan router dalam keputusannya      |

---

## 15. Open Questions & Risks

### 15.1 Open Questions

| #    | Pertanyaan                                                                                                                         | Owner        | Target Resolved |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------ | --------------- |
| OQ-1 | Apakah MySQL 8.0 akan digunakan untuk vector storage, atau perlu sidecar (ChromaDB/Qdrant)? MySQL 9+ mendukung VECTOR type native. | Backend Lead | Sprint 1        |
| OQ-2 | Berapa jumlah tenant yang direncanakan di v1.0? Ini menentukan apakah perlu sharding                                               | Product      | Sprint 1        |
| OQ-3 | Apakah live handoff ke human agent masuk scope v1.1 atau v2.0?                                                                     | Product      | Sprint 2        |
| OQ-4 | Apakah embed.js perlu support website dengan strict CSP? Perlu koordinasi domain whitelist                                         | Frontend     | Sprint 3        |
| OQ-5 | Apakah perlu multi-language UI (Bahasa Indonesia / English) dari awal?                                                             | Product      | Sprint 1        |
| OQ-6 | Berapa lama chat history disimpan? Perlu data retention policy                                                                     | Product      | Sprint 2        |

### 15.2 Risks

| Risk                                         | Likelihood | Impact   | Mitigasi                                                                 |
| -------------------------------------------- | ---------- | -------- | ------------------------------------------------------------------------ |
| AI provider API down                         | Medium     | High     | Fallback error message, retry logic, kemungkinan multi-provider fallback |
| MySQL vector storage tidak performant        | Medium     | High     | Evaluasi ChromaDB sidecar di Sprint 1, migrasi jika perlu                |
| SSE tidak berfungsi di beberapa WebView lama | Low        | Medium   | Fallback ke polling (interval 1 detik)                                   |
| Category router false positive tinggi        | Medium     | Medium   | Tuning threshold, A/B test, tambah context kategori                      |
| Credentials AI bocor                         | Low        | Critical | Enkripsi AES-256, audit log, never log credentials                       |
| embed.js konflik dengan CSS host website     | Medium     | Low      | Gunakan iframe (full isolation), bukan inline injection                  |
| Indexing KB lambat untuk dokumen besar       | Medium     | Medium   | Chunking paralel, limit upload size, progress indicator                  |

---

_Dokumen ini adalah living document. Setiap perubahan signifikan harus di-review oleh Tech Lead dan diupdate di changelog._

**Changelog:**

| Versi | Tanggal    | Perubahan                     |
| ----- | ---------- | ----------------------------- |
| 1.0.0 | 2026-05-04 | Initial draft — semua section |
