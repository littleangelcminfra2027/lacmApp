-- The shop a supplier registers after choosing the supplier role (design screen 10).
-- One shop per supplier account.
create table if not exists public.supplier_shops (
  owner_id uuid primary key references public.profiles (id) on delete cascade,
  phone text not null,
  shop_name text not null check (char_length(shop_name) between 2 and 80),
  owner_name text not null check (char_length(owner_name) between 2 and 60),
  gst_number text check (gst_number ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  products text[] not null check (cardinality(products) >= 1),
  delivery_radius_km smallint not null check (delivery_radius_km in (5, 10, 20, 50, 100)),
  -- Days follow JavaScript's Date#getDay(): 0 is Sunday.
  open_days smallint[] not null check (cardinality(open_days) >= 1),
  opens_at_hour smallint not null check (opens_at_hour between 0 and 23),
  closes_at_hour smallint not null check (closes_at_hour between 0 and 23),
  address text not null,
  city text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  district text not null,
  state text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint supplier_shops_hours_in_order check (closes_at_hour > opens_at_hour)
);

alter table public.supplier_shops enable row level security;

-- Each supplier manages only their own shop. Who can browse shops
-- (customers searching) is decided when the search query is built.
create policy "Suppliers can read their own shop"
  on public.supplier_shops for select
  using (auth.uid() = owner_id);

create policy "Suppliers can create their own shop"
  on public.supplier_shops for insert
  with check (auth.uid() = owner_id);

create policy "Suppliers can update their own shop"
  on public.supplier_shops for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- set_updated_at() is created in the profiles migration.
create trigger supplier_shops_set_updated_at
  before update on public.supplier_shops
  for each row execute function public.set_updated_at();
