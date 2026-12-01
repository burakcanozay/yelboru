-- ============================================================================
-- YELBÖRÜ İHA & VTOL — SUPABASE VERİTABANI, STORAGE & RLS KURULUM ŞEMASI
-- ============================================================================
-- Kurulum Adımları:
-- 1. Supabase Dashboard -> SQL Editor bölümüne bu dosyanın tamamını yapıştırıp çalıştırın.
-- 2. Authentication -> Users -> "Add user" ile yalnızca yetkili Admin e-posta/şifrenizi oluşturun.
--    (Authentication -> Providers -> Email altında "Enable Sign Ups" seçeneğini kapatmanız önerilir.)
-- 3. Project Settings -> API bölümünden Project URL ve anon public key değerlerini
--    proje kökündeki `.env` dosyasına (`.env.example` şablonuna göre) yazın.
-- ============================================================================

-- 1. CANLI SİTE İÇERİĞİ TABLOSU (Tek satır: id = 'main', JSONB payload)
create table if not exists public.site_content (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on table public.site_content to anon;
grant select, insert, update, delete on table public.site_content to authenticated;

alter table public.site_content enable row level security;

drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only authenticated admin can insert site content" on public.site_content;
create policy "Only authenticated admin can insert site content"
  on public.site_content
  for insert
  to authenticated
  with check (true);

drop policy if exists "Only authenticated admin can update site content" on public.site_content;
create policy "Only authenticated admin can update site content"
  on public.site_content
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Only authenticated admin can delete site content" on public.site_content;
create policy "Only authenticated admin can delete site content"
  on public.site_content
  for delete
  to authenticated
  using (true);

-- 2. İLETİŞİM FORMU GELEN MESAJLAR TABLOSU
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  subject text not null check (subject in ('sponsorship', 'membership', 'general')),
  message text not null,
  read boolean not null default false
);

grant insert on table public.contact_messages to anon;
grant select, insert, update, delete on table public.contact_messages to authenticated;

alter table public.contact_messages enable row level security;

-- Ziyaretçiler iletişim formundan mesaj gönderebilir (INSERT), ancak okuyamaz/silemez
drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
create policy "Anyone can submit contact messages"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (true);

-- Yalnızca giriş yapmış admin mesajları okuyabilir, okundu işaretleyebilir ve silebilir
drop policy if exists "Only authenticated admin can read contact messages" on public.contact_messages;
create policy "Only authenticated admin can read contact messages"
  on public.contact_messages
  for select
  to authenticated
  using (true);

drop policy if exists "Only authenticated admin can update contact messages" on public.contact_messages;
create policy "Only authenticated admin can update contact messages"
  on public.contact_messages
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Only authenticated admin can delete contact messages" on public.contact_messages;
create policy "Only authenticated admin can delete contact messages"
  on public.contact_messages
  for delete
  to authenticated
  using (true);

-- 3. MEDYA DEPOLAMA BUCKET'I (`media`: fotoğraf, video, sponsor logosu, PDF)
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view media files" on storage.objects;
create policy "Public can view media files"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Only authenticated admin can upload media files" on storage.objects;
create policy "Only authenticated admin can upload media files"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media');

drop policy if exists "Only authenticated admin can update media files" on storage.objects;
create policy "Only authenticated admin can update media files"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media')
  with check (bucket_id = 'media');

drop policy if exists "Only authenticated admin can delete media files" on storage.objects;
create policy "Only authenticated admin can delete media files"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media');
