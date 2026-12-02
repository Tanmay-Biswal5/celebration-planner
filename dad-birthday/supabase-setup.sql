-- Run this entire script once in Supabase Dashboard > SQL Editor.
-- Creates a PRIVATE bucket. Uploaded photos stay hidden until you approve their row.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'birthday-photos',
  'birthday-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create table if not exists public.birthday_photos (
  id uuid primary key default gen_random_uuid(),
  uploader_name text not null check (char_length(uploader_name) between 1 and 60),
  caption text not null default '' check (char_length(caption) <= 140),
  object_path text not null unique,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.birthday_photos enable row level security;
grant select, insert on public.birthday_photos to anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='birthday_photos' and policyname='Anyone can read approved birthday photos') then
    create policy "Anyone can read approved birthday photos"
      on public.birthday_photos for select to anon, authenticated
      using (status = 'approved');
  end if;

  if not exists (select 1 from pg_policies where schemaname='public' and tablename='birthday_photos' and policyname='Visitors can submit pending birthday photos') then
    create policy "Visitors can submit pending birthday photos"
      on public.birthday_photos for insert to anon, authenticated
      with check (status = 'pending');
  end if;

  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Visitors can upload birthday photos') then
    create policy "Visitors can upload birthday photos"
      on storage.objects for insert to anon, authenticated
      with check (bucket_id = 'birthday-photos');
  end if;

  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Approved birthday photos can be viewed') then
    create policy "Approved birthday photos can be viewed"
      on storage.objects for select to anon, authenticated
      using (
        bucket_id = 'birthday-photos'
        and exists (
          select 1
          from public.birthday_photos p
          where p.object_path = name
            and p.status = 'approved'
        )
      );
  end if;
end
$$;

-- There are deliberately no public UPDATE or DELETE policies.
-- Approve a photo in Table Editor by changing status from 'pending' to 'approved'.
