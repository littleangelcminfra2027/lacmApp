-- Labour on a site: who works there, daily attendance and advances
-- (design screens 26, 27 and 61). Only the person who added the site can see
-- or change its labour, matching the sites table.

create or replace function public.owns_site(target_site_id uuid)
returns boolean
language sql
stable
security invoker
as $$
  select exists (
    select 1 from public.sites
    where sites.id = target_site_id and sites.created_by = auth.uid()
  );
$$;

create table if not exists public.site_workers (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  skill text not null,
  daily_rate integer not null check (daily_rate between 100 and 20000),
  phone text check (phone ~ '^\+91[6-9][0-9]{9}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists site_workers_site_id_idx on public.site_workers (site_id);

create table if not exists public.site_attendance (
  site_id uuid not null references public.sites (id) on delete cascade,
  worker_id uuid not null references public.site_workers (id) on delete cascade,
  date date not null,
  mark text not null check (mark in ('present', 'half', 'absent')),
  updated_at timestamptz not null default now(),
  primary key (worker_id, date)
);

create index if not exists site_attendance_site_date_idx
  on public.site_attendance (site_id, date);

create table if not exists public.site_advances (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  worker_id uuid not null references public.site_workers (id) on delete cascade,
  amount integer not null check (amount between 50 and 100000),
  date date not null,
  method text not null check (method in ('cash', 'upi', 'bank')),
  note text check (char_length(note) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists site_advances_site_date_idx
  on public.site_advances (site_id, date);

alter table public.site_workers enable row level security;
alter table public.site_attendance enable row level security;
alter table public.site_advances enable row level security;

create policy "Site owners manage site workers"
  on public.site_workers for all
  using (public.owns_site(site_id))
  with check (public.owns_site(site_id));

create policy "Site owners manage attendance"
  on public.site_attendance for all
  using (public.owns_site(site_id))
  with check (public.owns_site(site_id));

create policy "Site owners manage advances"
  on public.site_advances for all
  using (public.owns_site(site_id))
  with check (public.owns_site(site_id));

create trigger site_workers_set_updated_at
  before update on public.site_workers
  for each row execute function public.set_updated_at();

create trigger site_attendance_set_updated_at
  before update on public.site_attendance
  for each row execute function public.set_updated_at();
