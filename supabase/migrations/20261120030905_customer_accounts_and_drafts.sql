/*
# Customer accounts: saved details, booking drafts and booking history

Plain English: customers can now create a TWOFOLD account. Their contact, address and
vehicle details are saved so the booking form fills itself in, an unfinished booking is
saved so they can resume it on any device, and requests they send while signed in are
linked to them so they can see their history and book again.

1. New tables
- `customer_profiles` (one row per customer)
  - `user_id` (uuid, primary key, defaults to the signed-in user)
  - `full_name`, `phone`, `email`, `contact_preference`
  - `address_line`, `city`, `zip`, `access_notes`
  - `vehicle_year`, `vehicle_make`, `vehicle_model`, `vehicle_size`
  - `created_at`, `updated_at`
- `booking_drafts` (one unfinished booking per customer)
  - `user_id` (uuid, primary key, defaults to the signed-in user)
  - `draft` (jsonb, the in-progress booking form)
  - `step` (int, which step they were on)
  - `updated_at`

2. Modified tables
- `booking_requests`: new nullable `customer_id` column that defaults to the signed-in
  user (stays empty for guests). Customers cannot choose its value: there is no column
  grant, so only the default can fill it.

3. Security
- RLS enabled on both new tables, with separate select/insert/update/delete policies that
  only allow a customer to touch their own row (`auth.uid() = user_id`).
- New SELECT policy on `booking_requests` so a signed-in customer can read only requests
  linked to them. Owners keep their existing full access. Customers still cannot update.
- Grants: `authenticated` only. Guests (`anon`) get nothing on the new tables.

4. Notes
1. No existing data is changed or removed; older requests simply have no customer link.
2. Price totals on requests remain estimates; owners confirm the final price.
*/

CREATE TABLE IF NOT EXISTS customer_profiles (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '' CHECK (char_length(full_name) <= 120),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 30),
  email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 200),
  contact_preference text NOT NULL DEFAULT 'text' CHECK (contact_preference IN ('call', 'text', 'email')),
  address_line text NOT NULL DEFAULT '' CHECK (char_length(address_line) <= 200),
  city text NOT NULL DEFAULT '' CHECK (char_length(city) <= 80),
  zip text NOT NULL DEFAULT '' CHECK (char_length(zip) <= 10),
  access_notes text NOT NULL DEFAULT '' CHECK (char_length(access_notes) <= 600),
  vehicle_year text NOT NULL DEFAULT '' CHECK (char_length(vehicle_year) <= 4),
  vehicle_make text NOT NULL DEFAULT '' CHECK (char_length(vehicle_make) <= 60),
  vehicle_model text NOT NULL DEFAULT '' CHECK (char_length(vehicle_model) <= 60),
  vehicle_size text NOT NULL DEFAULT 'sedan' CHECK (vehicle_size IN ('sedan', 'suv2', 'truck', 'suv3')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE customer_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON customer_profiles TO authenticated;

DROP POLICY IF EXISTS "Customers can view own profile" ON customer_profiles;
CREATE POLICY "Customers can view own profile" ON customer_profiles FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Customers can create own profile" ON customer_profiles;
CREATE POLICY "Customers can create own profile" ON customer_profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Customers can update own profile" ON customer_profiles;
CREATE POLICY "Customers can update own profile" ON customer_profiles FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Customers can delete own profile" ON customer_profiles;
CREATE POLICY "Customers can delete own profile" ON customer_profiles FOR DELETE
TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS booking_drafts (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  draft jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (pg_column_size(draft) <= 16000),
  step int NOT NULL DEFAULT 0 CHECK (step BETWEEN 0 AND 4),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE booking_drafts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON booking_drafts TO authenticated;

DROP POLICY IF EXISTS "Customers can view own draft" ON booking_drafts;
CREATE POLICY "Customers can view own draft" ON booking_drafts FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Customers can create own draft" ON booking_drafts;
CREATE POLICY "Customers can create own draft" ON booking_drafts FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Customers can update own draft" ON booking_drafts;
CREATE POLICY "Customers can update own draft" ON booking_drafts FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Customers can delete own draft" ON booking_drafts;
CREATE POLICY "Customers can delete own draft" ON booking_drafts FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'booking_requests' AND column_name = 'customer_id'
  ) THEN
    ALTER TABLE booking_requests ADD COLUMN customer_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS booking_requests_customer_id_idx ON booking_requests (customer_id);

DROP POLICY IF EXISTS "Customers can view own booking requests" ON booking_requests;
CREATE POLICY "Customers can view own booking requests" ON booking_requests FOR SELECT
TO authenticated USING (customer_id IS NOT NULL AND customer_id = auth.uid());
