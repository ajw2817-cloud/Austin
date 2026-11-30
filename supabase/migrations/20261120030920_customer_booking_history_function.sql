/*
# Customer booking history through a safe lookup

Plain English: instead of letting customers read their booking rows directly (which would
also expose the owners' private notes), customers get their history through a function
that returns only customer-facing fields for requests linked to them.

1. Security changes
- Removes the direct customer SELECT policy on `booking_requests` added just before.
- New function `my_booking_requests()` (SECURITY DEFINER, fixed search_path) returns
  the signed-in customer's own requests with customer-safe columns only. No owner notes.
- EXECUTE revoked from PUBLIC and anon; granted to authenticated.
*/

DROP POLICY IF EXISTS "Customers can view own booking requests" ON booking_requests;

CREATE OR REPLACE FUNCTION my_booking_requests()
RETURNS TABLE (
  reference text,
  status text,
  created_at timestamptz,
  preferred_date date,
  preferred_window text,
  scheduled_at timestamptz,
  package_id text,
  addon_ids text[],
  vehicle_year text,
  vehicle_make text,
  vehicle_model text,
  vehicle_size text,
  condition text,
  address_line text,
  city text,
  zip text,
  access_notes text,
  estimate_total numeric,
  quoted_total numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.reference, b.status, b.created_at, b.preferred_date, b.preferred_window, b.scheduled_at,
         b.package_id, b.addon_ids, b.vehicle_year, b.vehicle_make, b.vehicle_model, b.vehicle_size,
         b.condition, b.address_line, b.city, b.zip, b.access_notes, b.estimate_total, b.quoted_total
  FROM booking_requests b
  WHERE auth.uid() IS NOT NULL AND b.customer_id = auth.uid()
  ORDER BY b.created_at DESC
  LIMIT 50;
$$;

REVOKE EXECUTE ON FUNCTION my_booking_requests() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION my_booking_requests() TO authenticated;
