-- Jobs customers post (design screen 22) and the workers who apply (screen 23).
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  phone text not null,
  trade text not null check (trade in (
    'mason', 'plumber', 'electrician', 'painter', 'machine', 'contractor'
  )),
  description text not null check (char_length(description) between 10 and 500),
  site_location text not null check (char_length(site_location) >= 3),
  start_date date not null,
  workers_needed smallint not null check (workers_needed between 1 and 50),
  pay_type text not null check (pay_type in ('perDay', 'wholeJob')),
  budget integer not null check (budget between 100 and 10000000),
  urgent boolean not null default false,
  status text not null default 'open' check (status in ('open', 'inProgress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint jobs_daily_budget_in_range
    check (pay_type <> 'perDay' or budget <= 20000)
);

create index if not exists jobs_customer_id_idx on public.jobs (customer_id);

alter table public.jobs enable row level security;

-- Customers manage their own jobs. Who else can browse open jobs (workers
-- nearby, design screen 43) is decided when that feature is built.
create policy "Customers can read their own jobs"
  on public.jobs for select
  using (auth.uid() = customer_id);

create policy "Customers can post jobs"
  on public.jobs for insert
  with check (auth.uid() = customer_id);

create policy "Customers can update their own jobs"
  on public.jobs for update
  using (auth.uid() = customer_id)
  with check (auth.uid() = customer_id);

create trigger jobs_set_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

create table if not exists public.job_applications (
  job_id uuid not null references public.jobs (id) on delete cascade,
  worker_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'applied' check (status in ('applied', 'hired', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (job_id, worker_id)
);

alter table public.job_applications enable row level security;

create policy "Workers can see their own applications"
  on public.job_applications for select
  using (auth.uid() = worker_id);

create policy "Workers can apply to jobs"
  on public.job_applications for insert
  with check (auth.uid() = worker_id and status = 'applied');

create policy "Customers can see applications to their jobs"
  on public.job_applications for select
  using (exists (
    select 1 from public.jobs
    where jobs.id = job_applications.job_id and jobs.customer_id = auth.uid()
  ));

create policy "Customers can hire or decline applicants"
  on public.job_applications for update
  using (exists (
    select 1 from public.jobs
    where jobs.id = job_applications.job_id and jobs.customer_id = auth.uid()
  ));

create trigger job_applications_set_updated_at
  before update on public.job_applications
  for each row execute function public.set_updated_at();
