# Career Coach

An AI-powered career coaching workspace for job seekers and working professionals. Explore career decisions, prepare for interviews, and get contextual feedback on a resume through saved, conversational sessions.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/) [![React](https://img.shields.io/badge/React-19-087ea4?logo=react)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![AI SDK](https://img.shields.io/badge/AI%20SDK-6-18181b)](https://ai-sdk.dev/) [![Prisma](https://img.shields.io/badge/Prisma-7-2d3748?logo=prisma)](https://www.prisma.io/)

## Features

| Experience | Implementation |
| --- | --- |
| Conversational coaching | Streamed AI responses, Markdown rendering, copy and direct resend actions |
| Conversation workspace | Responsive sidebar, saved conversations, pinning, deletion, and paginated history |
| Quick starts | Editable prompts for resume feedback, interview practice, career exploration, and planning |
| Resume feedback | PDF uploads, text extraction, chunking, vector embeddings, and contextual retrieval |
| Conversation continuity | Persisted messages, token budgeting, and progressive memory summarization |
| Account access | Supabase email authentication, email confirmation, session handling, and validated forms |
| Failure recovery | Stream errors for quota exhaustion and rate limits, with retry of unanswered requests |

## Technical stack

| Layer | Technology |
| --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript |
| UI | Tailwind CSS 4, Lucide React, Plus Jakarta Sans |
| Forms | React Hook Form, Zod, hook-form resolvers |
| AI | Vercel AI SDK 6, Google Gemini, configurable text and embedding models |
| Persistence | PostgreSQL, pgvector, Prisma 7, PostgreSQL driver adapter |
| Authentication and files | Supabase Auth, `@supabase/ssr`, Supabase Storage |
| PDF processing | `pdf-parse` |
| Code quality | ESLint, TypeScript, Next.js production build |

## Architecture

Server Components handle route entry, authentication, and conversation history. Client Components handle interactive chat state, the composer, the transcript, document uploads, and navigation. Route handlers delegate persistence and retrieval to services and repositories.

```mermaid
flowchart LR
    UI[React chat workspace] --> API[Next.js route handlers]
    UI --> Auth[Supabase Auth]
    API --> Services[Chat and document services]
    Services --> DB[(PostgreSQL / pgvector)]
    Services --> Storage[Supabase Storage]
    Services --> Context[Context and memory pipeline]
    Context --> Gemini[Google Gemini via AI SDK]
    Gemini -->|Streamed text and errors| API
    API -->|UI message stream| UI
```

### AI request lifecycle

1. Validate the request and persist the user message in its conversation.
2. Retrieve relevant document chunks through vector similarity search or include an explicitly attached document's chunks.
3. Build model context from recent messages, conversation memory, and retrieved document content.
4. Stream text and error events to the client using the AI SDK UI message protocol.
5. Persist the completed assistant response. If generation fails, present the error and allow retry using the saved user-message ID.

PDF ingestion runs through a separate request. Extracted text is split into chunks, embedded, and stored alongside file metadata. Document vectors use 768 dimensions, and conversation retrieval uses linked documents.

### Frontend engineering decisions

- Keep transient UI state in interactive components and persisted conversation data on the server.
- Separate the composer, transcript, and sidebar so input, streaming, and navigation can evolve independently.
- Use explicit loading, error, disabled, and empty states for asynchronous actions.
- Preserve unsent drafts when resending an earlier message, and reuse saved request IDs when retrying unanswered messages.
- Use labeled icon controls, keyboard-operable actions, responsive layouts, and accessible form feedback.

## Project structure

```text
app/
  api/                   Chat, conversation, and document route handlers
  auth/callback/         Email confirmation callback
  chat/                  New chat and saved conversation routes
  login/                 Account access page
components/
  chat/                  Composer, transcript, sidebar, message types
  AuthForm.tsx           Authentication form
  CareerCoachDashboard.tsx
ai/
  context/               Context budgeting and memory construction
  prompts/               Career coach instructions
  handlers/              Completion persistence
  embedding.ts           Embedding generation
lib/
  chat/                  Client-side stream consumption
  db/                    Prisma client and repositories
  documents/             PDF extraction and chunking
  errors/                Error classification
  schemas/               Request and form validation
  services/              Conversation, memory, and retrieval logic
  supabase/              Authentication and document storage
  ai.ts                  Text model configuration
prisma/                  Database schema and migrations
proxy.ts                 Session refresh and route protection
```

## Local development

### Prerequisites

- Node.js 22 and npm
- A PostgreSQL database with the pgvector extension available
- A Supabase project with email authentication and Storage enabled
- A Google Gemini API key

### 1. Install dependencies

```bash
git clone https://github.com/Iqbal0786/career_coach_ai.git
cd career_coach_ai
npm ci
```

### 2. Configure environment variables

Create a local `.env` file at the repository root. Development uses the local PostgreSQL connection. Next.js and Prisma load environment-specific overrides, with explicitly provided process environment variables taking precedence.

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY"
GOOGLE_GENERATIVE_AI_API_KEY="YOUR_GEMINI_API_KEY"
GOOGLE_TEXT_MODEL="gemini-3.1-flash-lite"
GOOGLE_EMBEDDING_MODEL="gemini-embedding-001"
```

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server-side PostgreSQL connection |
| `DIRECT_URL` | Optional direct or session-mode connection used by Prisma migrations |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Supabase client key |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Server-side Gemini API authentication |
| `GOOGLE_TEXT_MODEL` | Optional text generation and memory model ID |
| `GOOGLE_EMBEDDING_MODEL` | Optional embedding model ID |

The model IDs shown are the application defaults. Update either model through the environment, then restart the server. Changing the embedding model requires regenerating existing document embeddings using the new model, even if the output dimensions are identical.

### 3. Prepare the database

Apply the checked-in migrations to a development database and generate the Prisma client.

```bash
npm run prisma:deploy
npm run prisma:generate
```

The Prisma schema, migration history, and embedding generator use 3072-dimensional vectors. This matches the existing stored embeddings and preserves their compatibility during a database migration.

### 4. Configure Supabase

- Enable email/password authentication and configure email confirmation.
- Add the local callback URL (`http://localhost:3000/auth/callback`) to the allowed redirect URLs, including the callback's `next` query parameter. Configure the corresponding production callback for deployed environments.
- Create a private Storage bucket named `media` and apply the SQL in [`lib/supabase/storage-policies.sql`](lib/supabase/storage-policies.sql) for local development.

The supplied Storage policies grant authenticated users bucket-level upload and read access. Per-user object access and document-ownership checks on all document routes are additional production hardening requirements.

### 5. Start the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, and sign in to access the chat workspace.

## Supabase database migration

Prisma manages the application schema and migration history. Supabase provides the managed PostgreSQL database alongside the existing Auth and Storage services.

### Prepare an empty Supabase application database

1. Open the existing Supabase project's **Connect** panel and select the Prisma connection method. Copy its runtime and migration connection URLs into `.env.production.local`. Keep `.env` pointed at the local PostgreSQL database, and optionally preserve the source URL as `LOCAL_DATABASE_URL` for the later data transfer.

   The project's `public` schema already contains tables belonging to another application. Career Coach uses the separate `career_coach` schema so Prisma can apply its own migration history independently. Add the `schema=career_coach` query parameter to both connection URLs.

   ```dotenv
   DATABASE_URL="postgresql://USER:PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true&schema=career_coach"
   DIRECT_URL="postgresql://USER:PASSWORD@POOLER_HOST:5432/postgres?schema=career_coach"
   ```

2. Run Prisma's native migration command against the production target. In PowerShell, set `NODE_ENV` explicitly and restore the previous value after the commands complete.

   ```powershell
   $previousNodeEnv = $env:NODE_ENV
   $env:NODE_ENV = 'production'
   try {
     npm run prisma:deploy
     if ($LASTEXITCODE -ne 0) { throw 'Supabase migration failed' }
     npm run prisma:status
     npm run prisma:generate
   } finally {
     if ($null -eq $previousNodeEnv) {
       Remove-Item Env:NODE_ENV -ErrorAction SilentlyContinue
     } else {
       $env:NODE_ENV = $previousNodeEnv
     }
   }
   ```

   Prisma CLI operations use `DIRECT_URL`. The application client uses `DATABASE_URL` and the schema specified in that URL. Vector queries also qualify the configured schema explicitly.

3. Verify the application tables, nullable `vector(3072)` embedding column, and migration history before transferring records. The latest migration enables row-level security on the application tables and revokes direct access from the Data API's anonymous and authenticated roles. Prisma continues accessing the tables through its server-side database role.

### Verified migration progress

- [x] Recreated the application schema in a fresh, isolated local PostgreSQL database using all 12 Prisma migrations.
- [x] Verified the embedding column and table protections.
- [x] Applied all 12 migrations to the Supabase `career_coach` schema. Prisma reports that the schema is up to date.
- [x] Verified all seven application tables were empty, row-level security was enabled, and the vector extension and `vector(3072)` column were located in the `career_coach` schema. The 11 pre-existing public tables were preserved.
- [x] Tested the transaction pooler runtime connection, Prisma model queries, and both vector similarity queries.
- [x] Verified that development selects local PostgreSQL and production selects Supabase. Applied the remaining migration locally and confirmed that existing application data was preserved.
- [ ] Validate and transfer application data after the empty schema is ready.
- [ ] Complete the data cutover and test authenticated workflows with transferred records.

The empty-schema phase is complete. The local source connection is retained in `.env`. The checked-in Prisma migrations own the application schema. Existing records will be transferred separately using PostgreSQL's native data backup and restore tools.

### Environment selection

| Environment | Database | Command |
| --- | --- | --- |
| Development | Local PostgreSQL from `.env` | `npm run dev` |
| Local Prisma migration | Local PostgreSQL from `.env` | `npm run prisma:migrate` |
| Local production build and server | Supabase from `.env.production.local` | `npm run build`, `npm start` |
| Production Prisma migration | Supabase with `NODE_ENV=production` | `npm run prisma:deploy` |

For a deployed environment, set `DATABASE_URL` and `DIRECT_URL` through the hosting platform's production environment settings. The ignored local environment files do not travel with the repository. Auth and document Storage currently share the existing Supabase project across both database environments.

## Routes and API

| Route | Purpose |
| --- | --- |
| `/` | Product landing page |
| `/login` | Sign-in and registration |
| `/chat` | New conversation workspace |
| `/chat/[chatId]` | Saved conversation |
| `POST /api/chat` | Submit or retry a question and stream a response |
| `GET /api/chats` | List recent conversations |
| `PATCH /api/chats/[chatId]` | Update conversation pinning |
| `DELETE /api/chats/[chatId]` | Delete a conversation |
| `POST /api/documents` | Upload and ingest a PDF |
| `GET /api/documents/chat` | List conversation documents |
| `GET /api/documents/download` | Generate a signed document download URL |
| `GET /auth/callback` | Exchange the authentication code and redirect |

## Verification and production build

```bash
npx tsc --noEmit
npm run lint
npm run build
npm start
```

`npm run build` generates the Prisma client, compiles the application, runs TypeScript checks, and generates the route output. The build requires network access to download Plus Jakarta Sans through `next/font`.

For production deployment, configure the environment variables on the hosting platform, prepare the database and Storage policies, and apply reviewed migrations with `npm run prisma:deploy`. Keep API keys and the database connection string server-side.

## Author

Developed by [Mohammad Iqbal](https://github.com/Iqbal0786).
