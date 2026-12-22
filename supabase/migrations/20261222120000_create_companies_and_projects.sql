-- Corporate infrastructure network (designs 35 to 39). Everyone signed in can
-- read it. Company accounts will write to it once company signup exists, so
-- there are no insert or update policies yet.
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sector text not null
    check (sector in ('infra', 'solar', 'wind', 'steel', 'refinery', 'roads')),
  head_office text not null,
  state text not null,
  states_count smallint not null default 1 check (states_count > 0),
  verified boolean not null default false,
  vendor_count integer not null default 0 check (vendor_count >= 0),
  -- Office contacts the company chose to share: [{id, title, purpose, phone}].
  contacts jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists companies_sector_idx on public.companies (sector, name);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null,
  sector text not null
    check (sector in ('infra', 'solar', 'wind', 'steel', 'refinery', 'roads')),
  capacity text not null,
  city text not null,
  state text not null,
  value_crore numeric(12, 2) not null check (value_crore >= 0),
  stage text not null
    check (stage in ('tender', 'earthwork', 'foundations', 'civil', 'maintenance')),
  starts_on date not null,
  ends_on date not null,
  progress smallint not null default 0 check (progress between 0 and 100),
  -- Tender and BOQ files: [{id, name, detail, url}].
  documents jsonb not null default '[]'::jsonb,
  contacts jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create index if not exists projects_company_id_idx on public.projects (company_id);
create index if not exists projects_state_sector_idx on public.projects (state, sector);

create table if not exists public.project_needs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  kind text not null
    check (kind in ('labour', 'vehicle', 'machine', 'subcontract', 'material')),
  title text not null,
  detail text not null default '',
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

create index if not exists project_needs_project_id_idx on public.project_needs (project_id);

alter table public.companies enable row level security;
alter table public.projects enable row level security;
alter table public.project_needs enable row level security;

create policy "Signed-in users read companies"
  on public.companies for select
  to authenticated
  using (true);

create policy "Signed-in users read projects"
  on public.projects for select
  to authenticated
  using (true);

create policy "Signed-in users read project needs"
  on public.project_needs for select
  to authenticated
  using (true);
