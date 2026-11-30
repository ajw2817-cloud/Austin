/*
# Create booking requests

1. Plain-English summary
   Stores detail requests submitted from the public website by guests (no account needed).
   A request is NOT a confirmed appointment: owners review and confirm the timing afterwards.

2. New Tables
   - `booking_requests`
     - `id` (uuid, primary key)
     - `reference` (text, unique) short code shown to the customer, e.g. TF-8K2Q7M
     - `status` (text) one of requested, quoted, approved, scheduled, completed, cancelled. Starts as requested.
     - `vehicle_year`, `vehicle_make`, `vehicle_model` (text) required vehicle identity
     - `vehicle_size` (text) sedan, suv2, truck, suv3
     - `special_materials` (boolean) delicate materials such as suede
     - `condition` (text) light, moderate, heavy
     - `package_id` (text) service catalog id
     - `addon_ids` (text[]) selected add-on ids
     - `concerns` (text) notes from the customer
     - `preferred_date` (date), `preferred_window` (text) morning, midday, afternoon
     - `address_line`, `city`, `zip`, `access_notes` (text) service location
     - `customer_name`, `phone`, `email` (text) contact details
     - `contact_preference` (text) call, text, email
     - `estimate_subtotal`, `estimate_discount`, `estimate_total` (numeric) the estimate the customer saw, before tax
     - `created_at` (timestamptz)

3. Security
   - RLS enabled.
   - Guests (anon) and signed-in users may only INSERT new requests, always with status `requested`.
   - No SELECT, UPDATE or DELETE is granted to anon/authenticated, so no visitor can read or change
     anyone's request. Owners will manage requests through a protected owner area in a later stage.

4. Important notes
   1. Estimates are stored for reference only; owners confirm the final price before any work.
   2. Check constraints keep values within the allowed lists and lengths.
*/

CREATE TABLE IF NOT EXISTS booking_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text UNIQUE NOT NULL CHECK (reference ~ '^TF-[A-Z0-9]{6}$'),
  status text NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested','quoted','approved','scheduled','completed','cancelled')),
  vehicle_year text NOT NULL CHECK (char_length(vehicle_year) BETWEEN 2 AND 4),
  vehicle_make text NOT NULL CHECK (char_length(vehicle_make) BETWEEN 1 AND 60),
  vehicle_model text NOT NULL CHECK (char_length(vehicle_model) BETWEEN 1 AND 60),
  vehicle_size text NOT NULL CHECK (vehicle_size IN ('sedan','suv2','truck','suv3')),
  special_materials boolean NOT NULL DEFAULT false,
  condition text NOT NULL CHECK (condition IN ('light','moderate','heavy')),
  package_id text NOT NULL CHECK (char_length(package_id) BETWEEN 1 AND 60),
  addon_ids text[] NOT NULL DEFAULT '{}' CHECK (cardinality(addon_ids) <= 10),
  concerns text NOT NULL DEFAULT '' CHECK (char_length(concerns) <= 1500),
  preferred_date date NOT NULL,
  preferred_window text NOT NULL CHECK (preferred_window IN ('morning','midday','afternoon')),
  address_line text NOT NULL CHECK (char_length(address_line) BETWEEN 3 AND 200),
  city text NOT NULL CHECK (char_length(city) BETWEEN 2 AND 80),
  zip text NOT NULL CHECK (zip ~ '^[0-9]{5}$'),
  access_notes text NOT NULL DEFAULT '' CHECK (char_length(access_notes) <= 600),
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 30),
  email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 200),
  contact_preference text NOT NULL DEFAULT 'text' CHECK (contact_preference IN ('call','text','email')),
  estimate_subtotal numeric(10,2) NOT NULL CHECK (estimate_subtotal >= 0),
  estimate_discount numeric(10,2) NOT NULL DEFAULT 0 CHECK (estimate_discount >= 0),
  estimate_total numeric(10,2) NOT NULL CHECK (estimate_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS booking_requests_status_idx ON booking_requests (status);
CREATE INDEX IF NOT EXISTS booking_requests_preferred_date_idx ON booking_requests (preferred_date);

ALTER TABLE booking_requests ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON booking_requests TO anon, authenticated;

DROP POLICY IF EXISTS "Guests can submit new requests" ON booking_requests;
CREATE POLICY "Guests can submit new requests"
ON booking_requests FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'requested' AND preferred_date >= CURRENT_DATE);
