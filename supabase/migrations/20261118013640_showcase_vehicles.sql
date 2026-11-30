/*
# Showcase vehicles ("Recently detailed" banner)

1. New Tables
- `showcase_vehicles`: cars the owners choose to feature in the scrolling banner on the home page.
  - `id` (uuid, primary key)
  - `year` (int, 1950-2100)
  - `make` (text, required, max 40)
  - `model` (text, required, max 40)
  - `service` (text, package name, optional, max 40)
  - `city` (text, optional, max 40)
  - `created_at` (timestamptz)
2. Security
- RLS enabled. Anyone can read (intentionally public showcase, contains no customer info).
- Only owners (is_owner()) can add, edit or remove rows.
*/

CREATE TABLE IF NOT EXISTS showcase_vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year int NOT NULL CHECK (year BETWEEN 1950 AND 2100),
  make text NOT NULL CHECK (char_length(make) BETWEEN 1 AND 40),
  model text NOT NULL CHECK (char_length(model) BETWEEN 1 AND 40),
  service text NOT NULL DEFAULT '' CHECK (char_length(service) <= 40),
  city text NOT NULL DEFAULT '' CHECK (char_length(city) <= 40),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS showcase_vehicles_created_idx ON showcase_vehicles (created_at DESC);

ALTER TABLE showcase_vehicles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON showcase_vehicles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON showcase_vehicles TO authenticated;

DROP POLICY IF EXISTS "Anyone can view showcase vehicles" ON showcase_vehicles;
CREATE POLICY "Anyone can view showcase vehicles" ON showcase_vehicles FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Owners can add showcase vehicles" ON showcase_vehicles;
CREATE POLICY "Owners can add showcase vehicles" ON showcase_vehicles FOR INSERT
TO authenticated WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can update showcase vehicles" ON showcase_vehicles;
CREATE POLICY "Owners can update showcase vehicles" ON showcase_vehicles FOR UPDATE
TO authenticated USING (is_owner()) WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can remove showcase vehicles" ON showcase_vehicles;
CREATE POLICY "Owners can remove showcase vehicles" ON showcase_vehicles FOR DELETE
TO authenticated USING (is_owner());
