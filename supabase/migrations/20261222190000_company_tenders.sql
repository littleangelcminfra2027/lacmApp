-- Companies publish tenders on their own projects (design 65). A BOQ can be
-- published on its own, and a tender can be shown to registered vendors only.
alter table public.tenders drop constraint if exists tenders_type_check;
alter table public.tenders
  add constraint tenders_type_check
  check (type in ('tender', 'workOrder', 'subcontract', 'boq'));

alter table public.tenders
  add column if not exists audience text not null default 'allVerified'
    check (audience in ('allVerified', 'registered'));

create policy "Companies publish tenders on their own projects"
  on public.tenders for insert
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and public.owns_company(p.company_id)
    )
  );
