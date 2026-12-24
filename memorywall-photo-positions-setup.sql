-- GalaXXI Archive · Posisi foto The Hall of Memories
-- Jalankan sekali di Supabase SQL Editor.
create table if not exists public.archive_memory_photo_positions (
 photo_url text primary key,
 position_x integer not null default 70 check (position_x between 0 and 3870),
 position_y integer not null default 220 check (position_y between 0 and 760),
 rotation numeric(5,2) not null default 0 check (rotation between -10 and 10),
 updated_at timestamptz not null default now()
);
alter table public.archive_memory_photo_positions enable row level security;
drop policy if exists "Public can read memory photo positions" on public.archive_memory_photo_positions;
drop policy if exists "Admins can manage memory photo positions" on public.archive_memory_photo_positions;
create policy "Public can read memory photo positions" on public.archive_memory_photo_positions for select to anon, authenticated using (true);
create policy "Admins can manage memory photo positions" on public.archive_memory_photo_positions for all to authenticated using (public.is_archive_admin()) with check (public.is_archive_admin());
grant select on public.archive_memory_photo_positions to anon, authenticated;
grant insert, update, delete on public.archive_memory_photo_positions to authenticated;
