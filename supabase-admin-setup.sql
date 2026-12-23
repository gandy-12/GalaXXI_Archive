-- GalaXXI Archive Admin Dashboard
-- Jalankan di Supabase SQL Editor setelah membuat akun admin melalui Authentication.
-- Jangan pernah memasukkan service_role key ke file website.

create table if not exists public.archive_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.archive_albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null default '',
  event_date date not null,
  photo_count integer not null default 0 check (photo_count >= 0),
  drive_url text not null,
  cover_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.archive_album_photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.archive_albums(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists archive_albums_event_date_idx
  on public.archive_albums (event_date desc);
create index if not exists archive_album_photos_album_id_idx
  on public.archive_album_photos (album_id);

-- Fungsi pemeriksaan admin. SECURITY DEFINER mencegah rekursi RLS
-- saat policy memeriksa tabel archive_admins.
create or replace function public.is_archive_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.archive_admins a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_archive_admin() from public;
grant execute on function public.is_archive_admin() to authenticated;

alter table public.archive_admins enable row level security;
alter table public.archive_albums enable row level security;
alter table public.archive_album_photos enable row level security;

drop policy if exists "Admin can read own admin record" on public.archive_admins;
create policy "Admin can read own admin record"
on public.archive_admins for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Public can read published archive albums" on public.archive_albums;
create policy "Public can read published archive albums"
on public.archive_albums for select
to anon, authenticated
using (is_published = true);

drop policy if exists "Admin can manage archive albums" on public.archive_albums;
create policy "Admin can manage archive albums"
on public.archive_albums for all
to authenticated
using (public.is_archive_admin())
with check (public.is_archive_admin());

drop policy if exists "Public can read photos of published albums" on public.archive_album_photos;
create policy "Public can read photos of published albums"
on public.archive_album_photos for select
to anon, authenticated
using (
  exists (
    select 1 from public.archive_albums a
    where a.id = album_id and a.is_published = true
  )
);

drop policy if exists "Admin can manage archive album photos" on public.archive_album_photos;
create policy "Admin can manage archive album photos"
on public.archive_album_photos for all
to authenticated
using (public.is_archive_admin())
with check (public.is_archive_admin());

-- Bucket publik hanya untuk foto yang memang sudah disetujui untuk ditampilkan.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'galaxxi-album-photos',
  'galaxxi-album-photos',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view GalaXXI album photos" on storage.objects;
create policy "Public can view GalaXXI album photos"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'galaxxi-album-photos');

drop policy if exists "Admin can upload GalaXXI album photos" on storage.objects;
create policy "Admin can upload GalaXXI album photos"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'galaxxi-album-photos'
  and public.is_archive_admin()
);

drop policy if exists "Admin can update GalaXXI album photos" on storage.objects;
create policy "Admin can update GalaXXI album photos"
on storage.objects for update
to authenticated
using (
  bucket_id = 'galaxxi-album-photos'
  and public.is_archive_admin()
)
with check (
  bucket_id = 'galaxxi-album-photos'
  and public.is_archive_admin()
);

drop policy if exists "Admin can delete GalaXXI album photos" on storage.objects;
create policy "Admin can delete GalaXXI album photos"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'galaxxi-album-photos'
  and public.is_archive_admin()
);

-- LANGKAH TERAKHIR:
-- 1. Buat user admin di Supabase Dashboard > Authentication > Users > Add user.
-- 2. Salin UUID user tersebut.
-- 3. Jalankan perintah berikut dengan UUID asli (hapus tanda komentar):
-- insert into public.archive_admins (user_id)
-- values ('PASTE-UUID-ADMIN-DI-SINI');
