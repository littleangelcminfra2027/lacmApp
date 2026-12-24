-- One-to-one chat messages (design screen 81). A conversation is every
-- message between two users, in either direction.
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users (id) on delete cascade,
  recipient_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('text', 'location', 'photo')),
  params jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (sender_id <> recipient_id),
  check (kind <> 'text' or char_length(params ->> 'body') between 1 and 1000)
);

create index if not exists chat_messages_pair_idx
  on public.chat_messages (sender_id, recipient_id, created_at desc);

create index if not exists chat_messages_unread_idx
  on public.chat_messages (recipient_id)
  where read_at is null;

alter table public.chat_messages enable row level security;

create policy "Users read their own conversations"
  on public.chat_messages for select
  using (auth.uid() in (sender_id, recipient_id));

-- The app sends text only for now; location and photo come with their libraries.
create policy "Users send messages as themselves"
  on public.chat_messages for insert
  with check (auth.uid() = sender_id and kind = 'text' and read_at is null);

create policy "Recipients mark messages read"
  on public.chat_messages for update
  using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id);

-- Recipients may only set read_at.
revoke update on public.chat_messages from authenticated;
grant update (read_at) on public.chat_messages to authenticated;
