/*
# Private customer feedback and public review link

1. New Tables
- `customer_feedback`: private feedback sent from the website, kept separate from public testimonials.
  - `id` (uuid, primary key)
  - `created_at` (timestamptz)
  - `customer_name` (text, optional, up to 120 chars)
  - `contact` (text, optional phone or email, up to 200 chars)
  - `rating` (smallint, optional 1-5; any rating is accepted, nothing is filtered)
  - `message` (text, required, 2-1500 chars)
  - `read_at` (timestamptz, set by owners when reviewed)

2. New Functions
- `public_review_url()`: returns only the Google review link from business settings so the public
  "Share Your Experience" button can use it. Exposes no other settings.

3. Security
- RLS enabled on `customer_feedback`.
- Anyone (anon, authenticated) may INSERT feedback (public form, intentionally open). Column-limited insert grant.
- Only owners (`is_owner()`) may SELECT, UPDATE (read_at only) and DELETE feedback.
- `testimonials`: grants tightened. anon gets SELECT only; authenticated gets SELECT/INSERT/UPDATE/DELETE
  (writes still limited to owners by existing policies).

4. Notes
1. No existing data is changed or removed.
*/

CREATE TABLE IF NOT EXISTS customer_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  customer_name text NOT NULL DEFAULT '' CHECK (char_length(customer_name) <= 120),
  contact text NOT NULL DEFAULT '' CHECK (char_length(contact) <= 200),
  rating smallint CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL CHECK (char_length(message) BETWEEN 2 AND 1500),
  read_at timestamptz
);

CREATE INDEX IF NOT EXISTS customer_feedback_created_idx ON customer_feedback (created_at DESC);

ALTER TABLE customer_feedback ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON customer_feedback FROM anon, authenticated;
GRANT INSERT (customer_name, contact, rating, message) ON customer_feedback TO anon, authenticated;
GRANT SELECT, DELETE ON customer_feedback TO authenticated;
GRANT UPDATE (read_at) ON customer_feedback TO authenticated;

DROP POLICY IF EXISTS "Anyone can send feedback" ON customer_feedback;
CREATE POLICY "Anyone can send feedback" ON customer_feedback FOR INSERT
TO anon, authenticated WITH CHECK (read_at IS NULL);

DROP POLICY IF EXISTS "Owners can view feedback" ON customer_feedback;
CREATE POLICY "Owners can view feedback" ON customer_feedback FOR SELECT
TO authenticated USING (is_owner());

DROP POLICY IF EXISTS "Owners can update feedback" ON customer_feedback;
CREATE POLICY "Owners can update feedback" ON customer_feedback FOR UPDATE
TO authenticated USING (is_owner()) WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can delete feedback" ON customer_feedback;
CREATE POLICY "Owners can delete feedback" ON customer_feedback FOR DELETE
TO authenticated USING (is_owner());

CREATE OR REPLACE FUNCTION public.public_review_url()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
SELECT COALESCE((SELECT google_review_url FROM business_settings WHERE id = 1), '');
$$;

REVOKE EXECUTE ON FUNCTION public.public_review_url() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_review_url() TO anon, authenticated;

REVOKE ALL ON testimonials FROM anon, authenticated;
GRANT SELECT ON testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON testimonials TO authenticated;
