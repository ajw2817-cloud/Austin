/*
# Customer testimonials (home page reviews carousel)

1. New Tables
- `testimonials`: real customer reviews the owners choose to feature on the home page.
  - `id` (uuid, primary key)
  - `customer_name` (text, required, max 60) - shown as given, e.g. "Maria G."
  - `city` (text, optional, max 40)
  - `vehicle` (text, optional, max 60)
  - `quote` (text, required, 10-600 chars)
  - `rating` (int, 1-5)
  - `created_at` (timestamptz)
2. Security
- RLS enabled. Anyone can read (intentionally public, published reviews only).
- Only owners (is_owner()) can add, edit or remove reviews.
*/

CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 1 AND 60),
  city text NOT NULL DEFAULT '' CHECK (char_length(city) <= 40),
  vehicle text NOT NULL DEFAULT '' CHECK (char_length(vehicle) <= 60),
  quote text NOT NULL CHECK (char_length(quote) BETWEEN 10 AND 600),
  rating int NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS testimonials_created_idx ON testimonials (created_at DESC);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON testimonials TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON testimonials TO authenticated;

DROP POLICY IF EXISTS "Anyone can view testimonials" ON testimonials;
CREATE POLICY "Anyone can view testimonials" ON testimonials FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Owners can add testimonials" ON testimonials;
CREATE POLICY "Owners can add testimonials" ON testimonials FOR INSERT
TO authenticated WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can update testimonials" ON testimonials;
CREATE POLICY "Owners can update testimonials" ON testimonials FOR UPDATE
TO authenticated USING (is_owner()) WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can remove testimonials" ON testimonials;
CREATE POLICY "Owners can remove testimonials" ON testimonials FOR DELETE
TO authenticated USING (is_owner());
