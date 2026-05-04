# Chatingan - AI Chatbot Platform

An advanced, multi-tenant AI Chatbot platform built with **Nuxt 3**, **LangChain**, and **Vue 3**. This platform allows organizations to configure custom AI agents, build domain-specific knowledge bases, and seamlessly embed intelligent chat widgets into their websites.

## 🚀 Features

- **Multi-Provider AI Agents**: Seamlessly integrate with industry-leading LLMs including OpenAI, Anthropic, Google Gemini, and Groq.
- **Dynamic Knowledge Base**: Train your AI by adding text documents or automatically scraping data from URLs.
- **Customizable Chat Widget**: Fully responsive, embeddable chat widget with customizable primary colors, bot names, and welcome messages.
- **Robust Admin Dashboard**: Manage agents, knowledge bases, and application settings with a beautiful, responsive, dark-mode first UI.
- **Asynchronous Processing**: Background job processing for scraping and indexing using BullMQ and Redis.
- **Secure Authentication**: JWT-based authentication system with secure middleware routing.

## 🛠 Tech Stack

### Frontend
- **Framework**: [Nuxt 3](https://nuxt.com/) / [Vue 3](https://vuejs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide Vue](https://lucide.dev/)
- **Charts**: [Chart.js](https://www.chartjs.org/) & vue-chartjs

### Backend
- **Server**: Nuxt Nitro
- **AI/LLM Engine**: [LangChain](https://js.langchain.com/) (@langchain/core, @langchain/openai, @langchain/anthropic, @langchain/google-genai)
- **Database**: MySQL 
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Job Queue**: [BullMQ](https://docs.bullmq.io/) & [ioredis](https://github.com/redis/ioredis)
- **Authentication**: `jose` (JWT) and `bcryptjs`
- **Web Scraping**: `cheerio`

## 📦 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- MySQL database instance
- Redis server (required for background job processing)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd chatting
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root directory and configure the following variables:
   ```env
   # Database Configuration
   DATABASE_URL="mysql://user:password@localhost:3306/chatingan_db"
   
   # Redis Configuration (BullMQ)
   REDIS_HOST="localhost"
   REDIS_PORT=6379

   # Authentication Security
   JWT_SECRET="your-secure-jwt-secret-key"
   ```

4. **Database Migration:**
   Generate and push the schema to your MySQL database using Drizzle Kit:
   ```bash
   npm run db:generate
   npm run db:push
   ```

### Running the Application

Start the development server:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`. 
Access the admin portal at `http://localhost:3000/admin/login`.

## 🗄️ Database Management

You can inspect and manage your database through the Drizzle Studio UI:
```bash
npm run db:studio
```

## 🧹 Code Quality

This project enforces strict linting rules using ESLint. To check and fix formatting issues automatically, run:
```bash
npm run lint:fix
```

## 📄 License

This project is proprietary and confidential. Unauthorized copying of this file, via any medium, is strictly prohibited.
