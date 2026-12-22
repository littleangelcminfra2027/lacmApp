-- Tender & BOQ (design 41) and the company directory (design 42). Read-only
-- to signed-in users until company accounts can write them.

-- Officers who chose to be listed: [{id, name, level, title, purpose, phone, state, projectName}].
-- Only office numbers the company approved go here, never personal ones.
alter table public.companies
  add column if not exists officers jsonb not null default '[]'::jsonb;

create table if not exists public.tenders (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  type text not null check (type in ('tender', 'workOrder', 'subcontract')),
  title text not null,
  value_crore numeric(12, 2) not null check (value_crore >= 0),
  last_date date not null,
  boq_url text,
  created_at timestamptz not null default now()
);

create index if not exists tenders_last_date_idx on public.tenders (last_date, type);

alter table public.tenders enable row level security;

create policy "Signed-in users read tenders"
  on public.tenders for select
  to authenticated
  using (true);
