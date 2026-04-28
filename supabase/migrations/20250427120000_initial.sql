-- Company Builder OS — initial schema + RLS
-- Apply with Supabase CLI or SQL editor.

create extension if not exists "pgcrypto";

-- Enums
create type public.project_status as enum ('draft', 'active', 'archived');
create type public.document_section as enum (
  'idea_intake',
  'company_blueprint',
  'prd',
  'model_routing_notes',
  'other'
);
create type public.agent_task_status as enum ('todo', 'doing', 'done');

-- Profiles mirror auth.users
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  slug text not null,
  status public.project_status not null default 'draft',
  default_model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create index projects_user_id_idx on public.projects (user_id);

alter table public.projects enable row level security;

create policy "projects_select_own"
  on public.projects for select
  to authenticated
  using (auth.uid() = user_id);

create policy "projects_insert_own"
  on public.projects for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "projects_update_own"
  on public.projects for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "projects_delete_own"
  on public.projects for delete
  to authenticated
  using (auth.uid() = user_id);

-- Workspaces (1:1 project)
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (project_id)
);

alter table public.workspaces enable row level security;

create policy "workspaces_rw"
  on public.workspaces for all
  to authenticated
  using (
    exists (
      select 1
      from public.projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  );

-- Documents
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  section public.document_section not null,
  title text not null default '',
  body text not null default '',
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  unique (workspace_id, section)
);

create index documents_workspace_id_idx on public.documents (workspace_id);

alter table public.documents enable row level security;

create policy "documents_rw"
  on public.documents for all
  to authenticated
  using (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
  );

-- Agent roles (seeded; read-only for authenticated)
create table public.agent_roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  description text,
  default_system_prompt text
);

alter table public.agent_roles enable row level security;

create policy "agent_roles_select"
  on public.agent_roles for select
  to authenticated
  using (true);

-- Agent tasks
create table public.agent_tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  role_id uuid references public.agent_roles (id) on delete set null,
  title text not null,
  status public.agent_task_status not null default 'todo',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index agent_tasks_workspace_id_idx on public.agent_tasks (workspace_id);

alter table public.agent_tasks enable row level security;

create policy "agent_tasks_rw"
  on public.agent_tasks for all
  to authenticated
  using (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
  );

-- Task outputs
create table public.task_outputs (
  id uuid primary key default gen_random_uuid(),
  agent_task_id uuid not null references public.agent_tasks (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.task_outputs enable row level security;

create policy "task_outputs_rw"
  on public.task_outputs for all
  to authenticated
  using (
    exists (
      select 1
      from public.agent_tasks t
      join public.workspaces w on w.id = t.workspace_id
      join public.projects p on p.id = w.project_id
      where t.id = agent_task_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.agent_tasks t
      join public.workspaces w on w.id = t.workspace_id
      join public.projects p on p.id = w.project_id
      where t.id = agent_task_id and p.user_id = auth.uid()
    )
  );

-- Decisions
create table public.decisions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null,
  context text not null default '',
  choice text not null default '',
  rationale text not null default '',
  decided_at timestamptz not null default now(),
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.decisions enable row level security;

create policy "decisions_rw"
  on public.decisions for all
  to authenticated
  using (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
    and created_by = auth.uid()
  )
  with check (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
    and created_by = auth.uid()
  );

-- Model calls / cost log
create table public.model_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  provider text not null,
  model text not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  cost_usd numeric(14, 6),
  latency_ms integer,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index model_calls_project_id_idx on public.model_calls (project_id);
create index model_calls_user_id_idx on public.model_calls (user_id);

alter table public.model_calls enable row level security;

create policy "model_calls_rw_own"
  on public.model_calls for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Launch checklist
create table public.launch_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.launch_items enable row level security;

create policy "launch_items_rw"
  on public.launch_items for all
  to authenticated
  using (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.workspaces w
      join public.projects p on p.id = w.project_id
      where w.id = workspace_id and p.user_id = auth.uid()
    )
  );

-- New user → profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Seed agent roles (idempotent)
insert into public.agent_roles (key, name, description, default_system_prompt)
values
  (
    'research',
    'Research',
    'Web and doc research; summarizes findings.',
    'You are a research analyst. Be concise and cite assumptions.'
  ),
  (
    'product',
    'Product / PRD',
    'Shapes scope, users, and requirements.',
    'You are a product manager. Prefer structured bullets and clear scope.'
  ),
  (
    'engineering',
    'Engineering',
    'Technical design and implementation notes.',
    'You are a senior engineer. Focus on tradeoffs and concrete next steps.'
  ),
  (
    'go_to_market',
    'Go-to-market',
    'Positioning, launch, and distribution.',
    'You are a GTM lead. Be practical about channels and sequencing.'
  )
on conflict (key) do nothing;
