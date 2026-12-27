-- Fixes "Officers read their company's registration" from the officer access
-- migration, which failed in two ways:
--   1. It read company_officers, whose own policy reads company_registrations,
--      so Postgres stopped every read of either table with "infinite recursion
--      detected in policy", for owners as well as officers.
--   2. Its "o.registration_id = id" compared with the officer row's own id, not
--      the registration's, so it never matched.

-- The registrations that list the signed-in user as an officer. Security
-- definer, so looking them up doesn't run company_officers' policies again.
create or replace function public.officer_registration_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select o.registration_id
  from public.company_officers o
  where lower(o.email) = lower(auth.jwt() ->> 'email');
$$;

drop policy if exists "Officers read their company's registration"
  on public.company_registrations;
create policy "Officers read their company's registration"
  on public.company_registrations for select
  using (id in (select public.officer_registration_ids()));
