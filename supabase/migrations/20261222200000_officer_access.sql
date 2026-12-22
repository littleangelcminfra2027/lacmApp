-- Officer login by work email (design 56). Supabase Auth sends the code;
-- only emails a company added to company_officers may then act for it.
-- Supabase's email sign-in must have "Allow new users to sign up" off for
-- email, or officers must be invited, since the app never creates them.

-- An officer reads their own officer row, and their company's registration.
create policy "Officers read their own officer row"
  on public.company_officers for select
  using (lower(email) = lower(auth.jwt() ->> 'email'));

create policy "Officers read their company's registration"
  on public.company_registrations for select
  using (
    exists (
      select 1 from public.company_officers o
      where o.registration_id = id
        and lower(o.email) = lower(auth.jwt() ->> 'email')
    )
  );

-- Owners and the officers their company added act for an approved company.
create or replace function public.owns_company(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.company_registrations r
    where r.company_id = target
      and r.status = 'approved'
      and (
        r.owner_id = auth.uid()
        or exists (
          select 1 from public.company_officers o
          where o.registration_id = r.id
            and lower(o.email) = lower(auth.jwt() ->> 'email')
        )
      )
  );
$$;
