/*
# Owner-editable prices

1. New Tables
- `price_settings`: owner overrides for any advertised price. The website ships with default prices;
  a row here replaces the default for its key everywhere on the site (packages, enhancements, club and business rates).
  - `key` (text, primary key) - e.g. `pkg.precision.suv`, `addon.pet-hair`, `member.sedan`, `fleet.min`
  - `amount` (integer dollars, 0-20000)
  - `updated_at` (timestamptz)
2. Security
- RLS enabled. Anyone can read (prices are intentionally public).
- Only owners (is_owner()) can add, change or remove price overrides.
3. Notes
1. No rows are seeded; removing a row restores the built-in default price.
*/

CREATE TABLE IF NOT EXISTS price_settings (
  key text PRIMARY KEY CHECK (key ~ '^[a-z]+(\.[a-z0-9-]+){1,2}$' AND char_length(key) <= 60),
  amount integer NOT NULL CHECK (amount BETWEEN 0 AND 20000),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE price_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON price_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON price_settings TO authenticated;

DROP POLICY IF EXISTS "Anyone can view prices" ON price_settings;
CREATE POLICY "Anyone can view prices" ON price_settings FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Owners can add prices" ON price_settings;
CREATE POLICY "Owners can add prices" ON price_settings FOR INSERT
TO authenticated WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can update prices" ON price_settings;
CREATE POLICY "Owners can update prices" ON price_settings FOR UPDATE
TO authenticated USING (is_owner()) WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can remove prices" ON price_settings;
CREATE POLICY "Owners can remove prices" ON price_settings FOR DELETE
TO authenticated USING (is_owner());
