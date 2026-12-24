-- Work orders, vendor bills and payments (designs 48, 49, 67 and 79).
-- The company that owns them reads them; it can only approve a pending bill.
-- Vendors' own views of these come with the vendor side of contracts.
create table if not exists public.work_orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  code text not null unique,
  title text not null,
  terms text not null default '',
  -- { id, name, phone, verified } of the vendor, as shown on the work order.
  vendor jsonb not null,
  status text not null default 'awaitingSign'
    check (status in ('awaitingSign', 'accepted', 'billed', 'paid')),
  rate_rupees integer not null check (rate_rupees > 0),
  rate_unit text not null check (rate_unit in ('day', 'month', 'job', 'bag')),
  value_rupees bigint not null check (value_rupees > 0),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  payment_days integer not null check (payment_days > 0),
  -- [{ step, on, by }] in order: issued, signed, started, billRaised.
  events jsonb not null default '[]'::jsonb,
  -- [{ id, name, signedOn, url? }]
  documents jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  work_order_id uuid not null references public.work_orders (id) on delete cascade,
  number text not null unique,
  vendor_name text not null,
  billed_to text not null,
  -- [{ label, amountRupees }] before tax.
  lines jsonb not null,
  -- [{ kind: cgst | sgst | igst, percent }]
  taxes jsonb not null,
  due_on date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'paid')),
  pdf_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  -- Null for an advance not tied to a work order.
  work_order_id uuid references public.work_orders (id) on delete set null,
  vendor_name text not null,
  paid_on date not null,
  amount_rupees bigint not null check (amount_rupees > 0),
  created_at timestamptz not null default now()
);

create index if not exists work_orders_company_id_idx on public.work_orders (company_id);
create index if not exists bills_company_id_idx on public.bills (company_id);
create index if not exists payments_company_id_idx on public.payments (company_id);

alter table public.work_orders enable row level security;
alter table public.bills enable row level security;
alter table public.payments enable row level security;

create policy "Companies read their work orders"
  on public.work_orders for select
  using (public.owns_company(company_id));

create policy "Companies read their bills"
  on public.bills for select
  using (public.owns_company(company_id));
create policy "Companies approve pending bills"
  on public.bills for update
  using (public.owns_company(company_id) and status = 'pending')
  with check (status = 'approved');

create policy "Companies read their payments"
  on public.payments for select
  using (public.owns_company(company_id));
