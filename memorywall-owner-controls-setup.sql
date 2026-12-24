-- GalaXXI Memory Wall: hak edit sementara untuk pemilik sticky note.
-- Jalankan sekali di Supabase SQL Editor. Tidak menyentuh tabel comments/Guestbook.
create extension if not exists pgcrypto with schema extensions;
alter table public.archive_memory_notes add column if not exists owner_token_hash text;
alter table public.archive_memory_notes drop constraint if exists archive_memory_notes_position_y_check;
alter table public.archive_memory_notes add constraint archive_memory_notes_position_y_check check (position_y is null or position_y between 25 and 760);
create or replace function public.create_memory_note(p_name text,p_message text,p_color text,p_owner_token text,p_x integer,p_y integer) returns bigint language plpgsql security definer set search_path=public,extensions as $$ declare new_id bigint; begin
if length(coalesce(p_owner_token,'')) < 32 then raise exception 'Invalid owner token'; end if;
if length(trim(coalesce(p_message,''))) < 1 or length(p_message) > 3000 then raise exception 'Invalid message'; end if;
if p_color not in ('vanilla','strawberry','sky','pistachio','lavender','peach') then raise exception 'Invalid color'; end if;
insert into public.archive_memory_notes(name,message,color,status,position_x,position_y,owner_token_hash) values(nullif(left(trim(coalesce(p_name,'')),40),''),trim(p_message),p_color,'approved',greatest(0,least(4000,p_x)),greatest(25,least(760,p_y)),encode(extensions.digest(p_owner_token,'sha256'),'hex')) returning id into new_id; return new_id; end; $$;
create or replace function public.move_own_memory_note(p_id bigint,p_owner_token text,p_x integer,p_y integer) returns boolean language plpgsql security definer set search_path=public,extensions as $$ begin update public.archive_memory_notes set position_x=greatest(0,least(4000,p_x)),position_y=greatest(25,least(760,p_y)) where id=p_id and owner_token_hash=encode(extensions.digest(p_owner_token,'sha256'),'hex'); return found; end; $$;
create or replace function public.delete_own_memory_note(p_id bigint,p_owner_token text) returns boolean language plpgsql security definer set search_path=public,extensions as $$ begin delete from public.archive_memory_notes where id=p_id and owner_token_hash=encode(extensions.digest(p_owner_token,'sha256'),'hex'); return found; end; $$;
revoke all on function public.create_memory_note(text,text,text,text,integer,integer) from public;
revoke all on function public.move_own_memory_note(bigint,text,integer,integer) from public;
revoke all on function public.delete_own_memory_note(bigint,text) from public;
grant execute on function public.create_memory_note(text,text,text,text,integer,integer) to anon,authenticated;
grant execute on function public.move_own_memory_note(bigint,text,integer,integer) to anon,authenticated;
grant execute on function public.delete_own_memory_note(bigint,text) to anon,authenticated;
-- Catatan lama tanpa token tetap hanya dapat dikelola admin.