# Company Builder OS

Private-first workspace for turning product and company ideas into structured work: PRDs, research notes, decisions, agent-style task lists (structured roles and outputs, not autonomous agents yet), model routing notes, cost logging, and launch checklists. Built to stay single-tenant today while the schema keeps a clear path to multi-tenant SaaS later.

## Stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind CSS v4** + **shadcn/ui**
- **Supabase** (Auth + Postgres + RLS policies in SQL migrations)
- **Drizzle ORM** + `postgres` for server-side queries (`DATABASE_URL`)
- **LLM**: OpenAI-compatible HTTP adapter (LM Studio, vLLM, OpenAI, etc.); stubs for Anthropic, Gemini, Perplexity

## Prerequisites

- Node.js **20+** (see `.nvmrc`)
- A **Supabase** project
- **npm** (repo uses `package-lock.json`)

## Local setup

1. **Clone and install**

   ```bash
   git clone <your-fork-or-repo-url>
   cd company-builder-os
   npm install
   ```

2. **Environment**

   ```bash
   cp .env.example .env.local
   ```

   Fill in at least:

   | Variable | Purpose |
   |----------|---------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (publishable) key |
   | `DATABASE_URL` | Postgres connection string for Drizzle (server-only) |
   | `NEXT_PUBLIC_SITE_URL` | Base URL for auth redirects (e.g. `http://localhost:3000`) |

   Optional LLM:

   | Variable | Purpose |
   |----------|---------|
   | `OPENAI_COMPATIBLE_BASE_URL` | e.g. `http://127.0.0.1:1234/v1` (LM Studio) |
   | `OPENAI_COMPATIBLE_API_KEY` | Often `lm-studio` locally |
   | `OPENAI_COMPATIBLE_DEFAULT_MODEL` | Default model id for generations |

3. **Database schema**

   In the Supabase SQL editor (or via `supabase db push` linked to the project), run:

   `supabase/migrations/20250427120000_initial.sql`

   That creates tables, RLS policies, the `profiles` trigger on `auth.users`, and seeds `agent_roles`.

4. **Supabase Auth URLs**

   In Supabase → Authentication → URL configuration, add:

   - Site URL: your local or production origin (e.g. `http://localhost:3000`)
   - Redirect URLs: `http://localhost:3000/auth/callback` (and your production callback URL when you deploy)

5. **Run**

   ```bash
   npm run dev
   ```

   Open the app, sign in with **magic link**, create a project, and use the workspace sidebar.

### `DATABASE_URL` notes

- For **local dev**, the “direct” Postgres URI from Supabase settings usually works.
- For **Vercel serverless**, prefer Supabase’s **pooled** connection string (transaction mode) so connections are not exhausted across many lambdas.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Next dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:generate` | Drizzle Kit: generate SQL from `lib/db/schema.ts` |
| `npm run db:push` | Drizzle Kit: push schema to `DATABASE_URL` (dev only; prefer SQL migrations for prod) |
| `npm run db:studio` | Drizzle Kit Studio |

## Deploy to Vercel

1. Push this repo to GitHub (or GitLab / Bitbucket).
2. **New Project** in Vercel → import the repo → deploy.
3. Copy all variables from `.env.example` into **Vercel → Project → Settings → Environment Variables** (Production + Preview as needed).
4. Add your Vercel URL to Supabase **Redirect URLs** (e.g. `https://<project>.vercel.app/auth/callback`).
5. Redeploy after changing env vars.

## Where to adapt next

| Area | Location |
|------|----------|
| UI & routes | `app/`, `components/` |
| DB schema | `lib/db/schema.ts` + new SQL under `supabase/migrations/` |
| Queries / business logic | `lib/services/` |
| Auth / session | `lib/supabase/`, `middleware.ts`, `lib/auth/` |
| LLM providers | `lib/llm/adapters/`, `lib/llm/router.ts` |
| Prompts / copy | route-level strings or a future `content/prompts/` tree |

## License

Private / your choice — set `license` in `package.json` when you publish.
