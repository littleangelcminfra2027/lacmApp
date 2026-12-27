-- Offers contractors send for one tender, work order or subcontract (design 41).
-- "Apply" on a tender used to send a general work application for the project,
-- which never said which tender it was for.
create table if not exists public.tender_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users (id) on delete cascade,
  tender_id uuid not null references public.tenders (id) on delete cascade,
  price_crore numeric(12, 2) not null check (price_crore > 0),
  available_from date not null,
  status text not null default 'sent' check (status in ('sent', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists tender_applications_applicant_idx
  on public.tender_applications (applicant_id, created_at desc);
create index if not exists tender_applications_tender_idx
  on public.tender_applications (tender_id, created_at desc);

alter table public.tender_applications enable row level security;

create policy "Applicants read their own tender applications"
  on public.tender_applications for select
  using (auth.uid() = applicant_id);
create policy "Applicants apply for tenders"
  on public.tender_applications for insert
  with check (auth.uid() = applicant_id and status = 'sent');
create policy "Companies read applications for their own tenders"
  on public.tender_applications for select
  using (
    exists (
      select 1
      from public.tenders t
      join public.projects p on p.id = t.project_id
      where t.id = tender_id and public.owns_company(p.company_id)
    )
  );
