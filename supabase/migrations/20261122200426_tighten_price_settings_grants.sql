/*
# Tighten price_settings privileges

1. Security
- Visitors (anon) may only read prices.
- Signed-in users keep select/insert/update/delete; row level security still limits writes to owners via is_owner().
- TRUNCATE, REFERENCES and TRIGGER removed from both roles.

2. Notes
- No data changes.
*/

REVOKE ALL ON public.price_settings FROM anon, authenticated;
GRANT SELECT ON public.price_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.price_settings TO authenticated;