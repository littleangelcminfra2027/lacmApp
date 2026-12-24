-- "Chat with owner" after a booking (design 69) needs the owner's user id.
alter table public.machine_bookings
  add column if not exists owner_id uuid references auth.users (id) on delete set null;
