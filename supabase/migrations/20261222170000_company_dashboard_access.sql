-- Company dashboard (design 46) and posting requirements (47). LACM links an
-- approved registration to its company in the network; from then on the
-- registration's owner can manage that company's vendors and post its needs.
alter table public.company_registrations
  add column if not exists company_id uuid references public.companies (id) on delete set null;

-- Vendors the company shortlisted are kept apart from those it accepted.
alter table public.vendor_requests drop constraint if exists vendor_requests_status_check;
alter table public.vendor_requests
  add constraint vendor_requests_status_check
  check (status in ('sent', 'shortlisted', 'accepted', 'declined'));

-- True when the signed-in user owns the approved account linked to the company.
create or replace function public.owns_company(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.company_registrations r
    where r.owner_id = auth.uid() and r.company_id = target and r.status = 'approved'
  );
$$;

create policy "Companies read vendor requests sent to them"
  on public.vendor_requests for select
  using (public.owns_company(company_id));
create policy "Companies decide on vendor requests"
  on public.vendor_requests for update
  using (public.owns_company(company_id))
  with check (status in ('shortlisted', 'declined'));

create policy "Companies post needs on their own projects"
  on public.project_needs for insert
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and public.owns_company(p.company_id)
    )
  );
