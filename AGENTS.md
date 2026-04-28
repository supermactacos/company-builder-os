<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Company Builder OS

- **App**: Next.js App Router under `app/` (dashboard, login, `projects/[projectId]/*`).
- **Data**: Drizzle schema in `lib/db/schema.ts`; SQL migrations in `supabase/migrations/` (source of truth for RLS). Server code uses `getDb()` from `lib/db/index.ts` with `DATABASE_URL`.
- **Auth**: Supabase magic link; `middleware.ts` refreshes session; `lib/supabase/server.ts` for server components and actions.
- **LLM**: `lib/llm/` — extend adapters; router picks OpenAI-compatible endpoint from env.

Before changing schema: update Drizzle **and** add a new Supabase migration so production stays in sync.
