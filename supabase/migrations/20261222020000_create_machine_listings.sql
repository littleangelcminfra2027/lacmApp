-- Machines that machine owners list for hire (design screen 9).
-- One owner can list several machines, so this has its own id.
create table if not exists public.machine_listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  phone text not null,
  machine_type text not null check (machine_type in (
    'jcb', 'excavator', 'crane', 'transitMixer', 'tractorTrolley',
    'tipperDumper', 'waterTanker', 'roadRoller', 'concretePump'
  )),
  model text not null check (char_length(model) between 2 and 60),
  year smallint not null check (year between 1980 and 2100),
  number_plate text not null,
  rate_per_hour integer not null check (rate_per_hour between 100 and 500000),
  rate_per_day integer not null check (rate_per_day between 100 and 500000),
  rate_per_trip integer check (rate_per_trip between 100 and 500000),
  operator_included boolean not null,
  operator_name text,
  service_radius_km smallint not null check (service_radius_km in (10, 25, 50, 100)),
  address text not null,
  city text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  district text not null,
  state text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint machine_listings_operator_name_given
    check (not operator_included or char_length(operator_name) >= 2)
);

create index if not exists machine_listings_owner_id_idx
  on public.machine_listings (owner_id);

alter table public.machine_listings enable row level security;

-- Each owner manages only their own machines. Who can browse listings
-- (customers searching) is decided when the search query is built.
create policy "Owners can read their own machines"
  on public.machine_listings for select
  using (auth.uid() = owner_id);

create policy "Owners can list their own machines"
  on public.machine_listings for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their own machines"
  on public.machine_listings for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can remove their own machines"
  on public.machine_listings for delete
  using (auth.uid() = owner_id);

-- set_updated_at() is created in the profiles migration.
create trigger machine_listings_set_updated_at
  before update on public.machine_listings
  for each row execute function public.set_updated_at();
