-- Company signup (designs 44, 58 and 77). LACM reviews each registration
-- before the company goes live in the network.
create table if not exists public.company_registrations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  phone text not null,
  name text not null,
  company_type text not null
    check (company_type in (
      'privateLimited', 'publicLimited', 'llp', 'partnership', 'proprietorship', 'government'
    )),
  gstin text not null check (gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  head_office text not null,
  sectors text[] not null check (cardinality(sectors) > 0),
  states text[] not null check (cardinality(states) > 0),
  status text not null default 'review' check (status in ('review', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.company_officers (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.company_registrations (id) on delete cascade,
  name text not null,
  level text not null,
  email text not null,
  -- The officer agreed to be listed in the Company Directory.
  listed boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  unique (registration_id, email)
);

alter table public.company_registrations enable row level security;
alter table public.company_officers enable row level security;

create policy "Owners read their registration"
  on public.company_registrations for select
  using (auth.uid() = owner_id);
create policy "Owners send a registration for review"
  on public.company_registrations for insert
  with check (auth.uid() = owner_id and status = 'review');

create policy "Owners read their officers"
  on public.company_officers for select
  using (
    exists (
      select 1 from public.company_registrations r
      where r.id = registration_id and r.owner_id = auth.uid()
    )
  );
create policy "Owners add officers while under review"
  on public.company_officers for insert
  with check (
    exists (
      select 1 from public.company_registrations r
      where r.id = registration_id and r.owner_id = auth.uid() and r.status = 'review'
    )
  );
