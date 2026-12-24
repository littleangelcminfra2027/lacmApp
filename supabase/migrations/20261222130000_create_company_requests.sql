-- What users send to companies: work applications (design 40), vendor
-- requests (45) and meeting requests (64). Senders can write and read their
-- own; company accounts will read the ones sent to them once they exist.

alter table public.project_needs
  add column if not exists rate_unit text not null default 'day'
    check (rate_unit in ('day', 'month', 'job', 'bag'));

create table if not exists public.work_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  role text not null
    check (role in ('machineOwner', 'contractor', 'manpower', 'supplier')),
  -- [{needId, quantity, rate}]
  lines jsonb not null check (jsonb_array_length(lines) > 0),
  available_from date not null,
  status text not null default 'sent' check (status in ('sent', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create table if not exists public.vendor_requests (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  supplies text[] not null check (cardinality(supplies) > 0),
  fleet jsonb not null default '{}'::jsonb,
  business_name text not null,
  base_location text not null,
  work_areas text not null,
  status text not null default 'sent' check (status in ('sent', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create table if not exists public.meeting_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  -- The id of the office contact in the company's or project's contacts.
  contact_id text not null,
  project_id uuid references public.projects (id) on delete set null,
  topic text not null
    check (topic in ('machines', 'manpower', 'material', 'subcontract', 'other')),
  mode text not null check (mode in ('office', 'video', 'phone')),
  date date not null,
  hour smallint not null check (hour between 0 and 23),
  message text check (message is null or char_length(message) <= 300),
  status text not null default 'sent' check (status in ('sent', 'confirmed', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists work_applications_applicant_idx
  on public.work_applications (applicant_id, created_at desc);
create index if not exists vendor_requests_vendor_idx
  on public.vendor_requests (vendor_id, created_at desc);
create index if not exists meeting_requests_requester_idx
  on public.meeting_requests (requester_id, created_at desc);

alter table public.work_applications enable row level security;
alter table public.vendor_requests enable row level security;
alter table public.meeting_requests enable row level security;

create policy "Applicants read their own applications"
  on public.work_applications for select
  using (auth.uid() = applicant_id);
create policy "Applicants send applications"
  on public.work_applications for insert
  with check (auth.uid() = applicant_id and status = 'sent');

create policy "Vendors read their own requests"
  on public.vendor_requests for select
  using (auth.uid() = vendor_id);
create policy "Vendors send requests"
  on public.vendor_requests for insert
  with check (auth.uid() = vendor_id and status = 'sent');

create policy "Requesters read their own meeting requests"
  on public.meeting_requests for select
  using (auth.uid() = requester_id);
create policy "Requesters send meeting requests"
  on public.meeting_requests for insert
  with check (auth.uid() = requester_id and status = 'sent');
