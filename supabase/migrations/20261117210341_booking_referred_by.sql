/*
# Add "referred by" to booking requests

1. Modified Tables
- `booking_requests`
- `referred_by` (text, default empty, max 80 characters): the name of the friend
who referred this customer, so owners can apply the $20 referral credit.
2. Security
- anon and authenticated may set `referred_by` when submitting a request (column-level INSERT grant).
- Existing RLS policies are unchanged; only owners can read requests.
*/

DO $$
BEGIN
IF NOT EXISTS (
SELECT 1 FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'booking_requests' AND column_name = 'referred_by'
) THEN
ALTER TABLE booking_requests ADD COLUMN referred_by text NOT NULL DEFAULT '';
ALTER TABLE booking_requests ADD CONSTRAINT booking_requests_referred_by_len CHECK (char_length(referred_by) <= 80);
END IF;
END $$;

GRANT INSERT (referred_by) ON booking_requests TO anon, authenticated;