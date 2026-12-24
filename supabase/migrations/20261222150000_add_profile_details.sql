-- Name, area and email a user can edit about themselves (design 59). The
-- mobile number stays the one they signed in with.
alter table public.profiles
  add column if not exists full_name text
    check (full_name is null or char_length(full_name) between 2 and 60),
  add column if not exists area text
    check (area is null or char_length(area) between 2 and 80),
  add column if not exists email text
    check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
