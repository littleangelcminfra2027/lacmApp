-- Building sites a customer or contractor runs (design screens 24, 25 and 60).
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  address text not null check (char_length(address) >= 5),
  work_type text not null check (work_type in (
    'house', 'duplex', 'shops', 'flats', 'repair', 'other'
  )),
  floors_above_ground smallint not null check (floors_above_ground between 0 and 20),
  start_date date not null,
  handover_date date,
  owner_name text,
  engineer_name text,
  budget bigint not null check (budget between 10000 and 1000000000),
  progress_percent smallint not null default 0 check (progress_percent between 0 and 100),
  -- Ordered list of { key, status, doneOn }. Keys match SITE_STAGES in the app.
  stages jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sites_created_by_idx on public.sites (created_by);

alter table public.sites enable row level security;

-- Only the person who added a site sees and edits it for now. Sharing a site
-- with an engineer or company comes with the company screens.
create policy "Users can read their own sites"
  on public.sites for select
  using (auth.uid() = created_by);

create policy "Users can add sites"
  on public.sites for insert
  with check (auth.uid() = created_by);

create policy "Users can update their own sites"
  on public.sites for update
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

create trigger sites_set_updated_at
  before update on public.sites
  for each row execute function public.set_updated_at();
