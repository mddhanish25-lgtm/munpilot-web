-- MUNPilot tables. This migration uses its own table names and does not alter
-- existing application tables in the Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.munpilot_workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My delegation',
  country text not null,
  committee text not null,
  agenda text not null default '',
  position_brief jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.munpilot_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid not null references public.munpilot_workspaces(id) on delete cascade,
  kind text not null check (kind in ('topics','speech','gsl','framework','rebuttal','working_paper','draft_resolution','research')),
  title text not null,
  content jsonb not null default '{}'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists munpilot_workspaces_user_updated_idx on public.munpilot_workspaces (user_id, updated_at desc);
create index if not exists munpilot_documents_user_workspace_created_idx on public.munpilot_documents (user_id, workspace_id, created_at desc);

alter table public.munpilot_workspaces enable row level security;
alter table public.munpilot_documents enable row level security;

drop policy if exists "MUNPilot users can read their workspaces" on public.munpilot_workspaces;
create policy "MUNPilot users can read their workspaces" on public.munpilot_workspaces for select to authenticated using (auth.uid() = user_id);
drop policy if exists "MUNPilot users can create their workspaces" on public.munpilot_workspaces;
create policy "MUNPilot users can create their workspaces" on public.munpilot_workspaces for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "MUNPilot users can update their workspaces" on public.munpilot_workspaces;
create policy "MUNPilot users can update their workspaces" on public.munpilot_workspaces for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "MUNPilot users can delete their workspaces" on public.munpilot_workspaces;
create policy "MUNPilot users can delete their workspaces" on public.munpilot_workspaces for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "MUNPilot users can read their documents" on public.munpilot_documents;
create policy "MUNPilot users can read their documents" on public.munpilot_documents for select to authenticated using (auth.uid() = user_id);
drop policy if exists "MUNPilot users can create their documents" on public.munpilot_documents;
create policy "MUNPilot users can create their documents" on public.munpilot_documents for insert to authenticated with check (auth.uid() = user_id and exists (select 1 from public.munpilot_workspaces w where w.id = workspace_id and w.user_id = auth.uid()));
drop policy if exists "MUNPilot users can update their documents" on public.munpilot_documents;
create policy "MUNPilot users can update their documents" on public.munpilot_documents for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id and exists (select 1 from public.munpilot_workspaces w where w.id = workspace_id and w.user_id = auth.uid()));
drop policy if exists "MUNPilot users can delete their documents" on public.munpilot_documents;
create policy "MUNPilot users can delete their documents" on public.munpilot_documents for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.munpilot_workspaces to authenticated;
grant select, insert, update, delete on public.munpilot_documents to authenticated;
