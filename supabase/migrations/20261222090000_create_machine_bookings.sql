-- Machine booking requests from customers (design screens 19 and 69).
-- The machine list still comes from sample data in the app, so machine_id is
-- text for now and the machine's title, type and owner are copied onto the
-- booking. Point machine_id at machine_listings once browsing reads listings.
create table if not exists public.machine_bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  machine_id text not null,
  machine_title text not null,
  machine_type text not null,
  owner_name text not null,
  owner_phone text not null,
  site_id uuid references public.sites (id) on delete set null,
  site_label text not null check (char_length(site_label) between 3 and 200),
  date date not null,
  start_hour smallint not null check (start_hour between 0 and 23),
  rate_unit text not null check (rate_unit in ('hour', 'day', 'trip')),
  quantity smallint not null check (quantity between 1 and 30),
  operator_included boolean not null,
  estimate integer not null check (estimate >= 0),
  status text not null default 'requested'
    check (status in ('requested', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists machine_bookings_customer_id_idx
  on public.machine_bookings (customer_id, date);

create index if not exists machine_bookings_site_id_idx
  on public.machine_bookings (site_id);

alter table public.machine_bookings enable row level security;

-- Customers see their own bookings and can only send new requests. Owners
-- confirming or completing a booking comes with the owner-side inbox.
create policy "Customers read their own bookings"
  on public.machine_bookings for select
  using (auth.uid() = customer_id);

create policy "Customers send booking requests"
  on public.machine_bookings for insert
  with check (
    auth.uid() = customer_id
    and status = 'requested'
    and (site_id is null or public.owns_site(site_id))
  );

create trigger machine_bookings_set_updated_at
  before update on public.machine_bookings
  for each row execute function public.set_updated_at();
