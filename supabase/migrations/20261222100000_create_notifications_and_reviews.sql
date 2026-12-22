-- Notifications: written by the server (Edge Functions or database triggers
-- running as the service role), read by the user they belong to.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null
    check (kind in (
      'quotesReceived', 'bookingConfirmed', 'newApplicants',
      'wagesDue', 'verified', 'rateWorker'
    )),
  params jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists notifications_user_id_idx
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "Users read their own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "Users mark their own notifications read"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- The app may only set read_at; everything else is the server's.
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Reviews of finished work. For now a review names the worker or provider as
-- shown on the notification; linking it to their profile comes with
-- provider ratings.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_id uuid not null references auth.users (id) on delete cascade,
  subject_name text not null,
  work text not null,
  area text not null,
  finished_on date not null,
  rating smallint not null check (rating between 1 and 5),
  tags text[] not null default '{}',
  text text check (text is null or char_length(text) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists reviews_reviewer_id_idx
  on public.reviews (reviewer_id, created_at desc);

alter table public.reviews enable row level security;

create policy "Reviewers read their own reviews"
  on public.reviews for select
  using (auth.uid() = reviewer_id);

create policy "Reviewers write their own reviews"
  on public.reviews for insert
  with check (auth.uid() = reviewer_id);
