-- One report per site per day (design screen 31). Material use from the report
-- goes into material_usage; owns_site() comes from the site labour migration.
create table if not exists public.daily_reports (
  site_id uuid not null references public.sites (id) on delete cascade,
  date date not null,
  work_done text not null check (char_length(work_done) between 5 and 1000),
  issues text check (char_length(issues) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (site_id, date)
);

alter table public.daily_reports enable row level security;

create policy "Site owners manage daily reports"
  on public.daily_reports for all
  using (public.owns_site(site_id))
  with check (public.owns_site(site_id));

create trigger daily_reports_set_updated_at
  before update on public.daily_reports
  for each row execute function public.set_updated_at();
