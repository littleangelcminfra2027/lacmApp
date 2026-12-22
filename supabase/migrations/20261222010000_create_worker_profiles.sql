-- Profile a worker fills in after choosing the worker role (design screen 8).
create table if not exists public.worker_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  phone text not null,
  full_name text not null check (char_length(full_name) between 2 and 60),
  skills text[] not null check (cardinality(skills) between 1 and 5),
  experience_years smallint not null check (experience_years between 0 and 60),
  daily_rate integer not null check (daily_rate between 100 and 20000),
  work_radius_km smallint not null check (work_radius_km in (5, 10, 15, 25, 50)),
  address text not null,
  city text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  district text not null,
  state text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.worker_profiles enable row level security;

-- Each worker manages only their own profile. Who can browse worker profiles
-- (customers searching) is decided when the search query is built.
create policy "Workers can read their own profile"
  on public.worker_profiles for select
  using (auth.uid() = id);

create policy "Workers can create their own profile"
  on public.worker_profiles for insert
  with check (auth.uid() = id);

create policy "Workers can update their own profile"
  on public.worker_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- set_updated_at() is created in the profiles migration.
create trigger worker_profiles_set_updated_at
  before update on public.worker_profiles
  for each row execute function public.set_updated_at();
