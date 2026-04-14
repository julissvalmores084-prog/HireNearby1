## Supabase Phase 4 Migration

Run this in Supabase SQL editor.

```sql
-- Core profile fields used by app
alter table public.profiles
  add column if not exists user_type text,
  add column if not exists contact_number text,
  add column if not exists is_verified boolean default false,
  add column if not exists profile_picture text,
  add column if not exists last_seen timestamptz,
  add column if not exists updated_at timestamptz default now();

-- Conversation table
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  worker_id uuid not null references auth.users(id) on delete cascade,
  client_name text,
  worker_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Messages table unified on conversation_id
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_name text,
  message text,
  image_url text,
  read boolean default false,
  created_at timestamptz default now()
);

create index if not exists idx_messages_conversation_created
  on public.messages (conversation_id, created_at);

create index if not exists idx_messages_receiver_unread
  on public.messages (conversation_id, read);

-- User location table
create table if not exists public.user_locations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  latitude double precision,
  longitude double precision,
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.user_locations enable row level security;

-- Profiles policies
drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "profiles_upsert_self" on public.profiles;
create policy "profiles_upsert_self"
on public.profiles for insert
with check (auth.uid() = id);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
on public.profiles for update
using (auth.uid() = id);

-- Conversations policies
drop policy if exists "conversations_member_select" on public.conversations;
create policy "conversations_member_select"
on public.conversations for select
using (auth.uid() = client_id or auth.uid() = worker_id);

drop policy if exists "conversations_member_insert" on public.conversations;
create policy "conversations_member_insert"
on public.conversations for insert
with check (auth.uid() = client_id or auth.uid() = worker_id);

drop policy if exists "conversations_member_update" on public.conversations;
create policy "conversations_member_update"
on public.conversations for update
using (auth.uid() = client_id or auth.uid() = worker_id);

-- Messages policies
drop policy if exists "messages_member_select" on public.messages;
create policy "messages_member_select"
on public.messages for select
using (
  exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and (c.client_id = auth.uid() or c.worker_id = auth.uid())
  )
);

drop policy if exists "messages_sender_insert" on public.messages;
create policy "messages_sender_insert"
on public.messages for insert
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and (c.client_id = auth.uid() or c.worker_id = auth.uid())
  )
);

drop policy if exists "messages_member_update_read" on public.messages;
create policy "messages_member_update_read"
on public.messages for update
using (
  exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and (c.client_id = auth.uid() or c.worker_id = auth.uid())
  )
);

-- User locations policies
drop policy if exists "locations_select_self" on public.user_locations;
create policy "locations_select_self"
on public.user_locations for select
using (auth.uid() = user_id);

drop policy if exists "locations_upsert_self" on public.user_locations;
create policy "locations_upsert_self"
on public.user_locations for insert
with check (auth.uid() = user_id);

drop policy if exists "locations_update_self" on public.user_locations;
create policy "locations_update_self"
on public.user_locations for update
using (auth.uid() = user_id);
```

### Storage Buckets

```sql
insert into storage.buckets (id, name, public)
values ('profile-pictures', 'profile-pictures', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('chat-images', 'chat-images', true)
on conflict (id) do nothing;

drop policy if exists "profile_pictures_owner_insert" on storage.objects;
create policy "profile_pictures_owner_insert"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-pictures'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "profile_pictures_owner_update" on storage.objects;
create policy "profile_pictures_owner_update"
on storage.objects for update to authenticated
using (
  bucket_id = 'profile-pictures'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "profile_pictures_public_read" on storage.objects;
create policy "profile_pictures_public_read"
on storage.objects for select
using (bucket_id = 'profile-pictures');

drop policy if exists "chat_images_member_insert" on storage.objects;
create policy "chat_images_member_insert"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'chat-images'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "chat_images_public_read" on storage.objects;
create policy "chat_images_public_read"
on storage.objects for select
using (bucket_id = 'chat-images');
```
