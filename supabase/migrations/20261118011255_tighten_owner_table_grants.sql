/*
# Tighten access on owner-only tables

1. Plain-English summary
   - The owner tables were already protected by row rules, so visitors could not read or change them.
   - This removes leftover broad permissions so only the exact actions the owner dashboard uses remain.

2. Modified tables
   - `owners`: signed-out visitors lose all access; signed-in users keep read only (row rules still limit it to owners).
   - `owner_invites`: signed-out visitors lose all access; signed-in users keep read, create and remove (owners only by row rules).
   - `business_settings`: signed-out visitors lose all access; signed-in users keep read and update (owners only by row rules).

3. Security
   - No policies change. No data is touched.
*/

REVOKE ALL ON owners FROM anon;
REVOKE ALL ON owner_invites FROM anon;
REVOKE ALL ON business_settings FROM anon;

REVOKE INSERT, UPDATE, DELETE ON owners FROM authenticated;
REVOKE UPDATE ON owner_invites FROM authenticated;
REVOKE INSERT, DELETE ON business_settings FROM authenticated;

GRANT SELECT ON owners TO authenticated;
GRANT SELECT, INSERT, DELETE ON owner_invites TO authenticated;
GRANT SELECT, UPDATE ON business_settings TO authenticated;
