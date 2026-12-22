-- Material deliveries and use on a site (design screens 28 and 62) and other
-- site expenses (screens 30 and 63). owns_site() comes from the site labour
-- migration: only the person who added the site can see or change these.

create table if not exists public.material_receipts (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  material text not null check (material in (
    'cement', 'steel', 'sand', 'aggregate', 'bricks', 'tiles'
  )),
  quantity numeric(12, 2) not null check (quantity > 0),
  unit text not null check (unit in ('bags', 'tonne', 'brass', 'pieces', 'boxes', 'kg')),
  supplier text not null check (char_length(supplier) between 2 and 80),
  rate integer not null check (rate between 1 and 1000000),
  total bigint not null check (total >= 0),
  received_by text,
  date date not null,
  created_at timestamptz not null default now()
);

create index if not exists material_receipts_site_date_idx
  on public.material_receipts (site_id, date);

create table if not exists public.material_usage (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  material text not null,
  quantity numeric(12, 2) not null check (quantity > 0),
  unit text not null,
  date date not null,
  created_at timestamptz not null default now()
);

create index if not exists material_usage_site_idx on public.material_usage (site_id);

create table if not exists public.site_expenses (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  type text not null check (type in (
    'labour', 'material', 'machine', 'transport', 'food', 'other'
  )),
  amount bigint not null check (amount between 1 and 10000000),
  paid_to text not null check (char_length(paid_to) between 2 and 80),
  date date not null,
  method text not null check (method in ('cash', 'upi', 'bank')),
  created_at timestamptz not null default now()
);

create index if not exists site_expenses_site_date_idx on public.site_expenses (site_id, date);

alter table public.material_receipts enable row level security;
alter table public.material_usage enable row level security;
alter table public.site_expenses enable row level security;

create policy "Site owners manage material receipts"
  on public.material_receipts for all
  using (public.owns_site(site_id))
  with check (public.owns_site(site_id));

create policy "Site owners manage material use"
  on public.material_usage for all
  using (public.owns_site(site_id))
  with check (public.owns_site(site_id));

create policy "Site owners manage site expenses"
  on public.site_expenses for all
  using (public.owns_site(site_id))
  with check (public.owns_site(site_id));
