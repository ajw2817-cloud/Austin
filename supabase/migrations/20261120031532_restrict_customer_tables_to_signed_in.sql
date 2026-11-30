/*
# Restrict customer tables to signed-in customers

1. Purpose
- Removes default platform privileges that the `anon` (signed-out) role
  received on the two customer tables. Row level security already returned
  nothing to anon, so behavior does not change; this is defense in depth.

2. Modified Tables
- `customer_profiles`: REVOKE ALL FROM anon.
- `booking_drafts`: REVOKE ALL FROM anon.

3. Security
- `authenticated` keeps SELECT, INSERT, UPDATE, DELETE, still limited to the
  caller's own row by the existing four own-row policies.

4. Notes
1. Safe to re-run; REVOKE is idempotent.
2. No data is changed.
*/

REVOKE ALL ON public.customer_profiles FROM anon;
REVOKE ALL ON public.booking_drafts FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.booking_drafts TO authenticated;
