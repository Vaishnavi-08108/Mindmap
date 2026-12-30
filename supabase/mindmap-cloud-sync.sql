-- MindMap optional cloud backup (Supabase)
-- Run this in the Supabase SQL Editor. Enable email OTP in Authentication settings.
create table if not exists public.mindmap_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  workspace jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.mindmap_workspaces enable row level security;
drop policy if exists "Users can read their own MindMap backup" on public.mindmap_workspaces;
create policy "Users can read their own MindMap backup"
  on public.mindmap_workspaces for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "Users can insert their own MindMap backup" on public.mindmap_workspaces;
create policy "Users can insert their own MindMap backup"
  on public.mindmap_workspaces for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "Users can update their own MindMap backup" on public.mindmap_workspaces;
create policy "Users can update their own MindMap backup"
  on public.mindmap_workspaces for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.mindmap_workspaces to authenticated;
