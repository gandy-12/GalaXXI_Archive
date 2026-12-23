-- GalaXXI Archive: Homepage Layout Settings
-- Run once in Supabase Dashboard > SQL Editor.
create table if not exists public.archive_site_settings (
  id text primary key,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.archive_site_settings enable row level security;
drop policy if exists "Public can read homepage layout" on public.archive_site_settings;
create policy "Public can read homepage layout"
on public.archive_site_settings for select
to anon, authenticated
using (id = 'homepage');
drop policy if exists "Archive admins can insert homepage layout" on public.archive_site_settings;
create policy "Archive admins can insert homepage layout"
on public.archive_site_settings for insert
to authenticated
with check (
  id = 'homepage'
  and exists (select 1 from public.archive_admins a where a.user_id = auth.uid())
);
drop policy if exists "Archive admins can update homepage layout" on public.archive_site_settings;
create policy "Archive admins can update homepage layout"
on public.archive_site_settings for update
to authenticated
using (
  id = 'homepage'
  and exists (select 1 from public.archive_admins a where a.user_id = auth.uid())
)
with check (
  id = 'homepage'
  and exists (select 1 from public.archive_admins a where a.user_id = auth.uid())
);
\n-- Explicit API grants (RLS above still controls which rows can be changed).\ngrant select on public.archive_site_settings to anon, authenticated;\ngrant insert, update on public.archive_site_settings to authenticated;\n