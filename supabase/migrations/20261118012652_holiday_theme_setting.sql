/*
# Holiday theme setting

1. Plain-English summary
   - Lets the owners choose which holiday theme the public site shows:
     follow the calendar automatically, turn themes off, or force one specific holiday.

2. Modified tables
   - `business_settings`
     - `holiday_mode` (text, default 'auto'): one of auto, off, halloween, thanksgiving, christmas, easter.

3. New functions
   - `public_holiday_mode()`: returns only the holiday_mode value so every visitor's browser
     can apply the chosen theme. It exposes nothing else from the settings table.

4. Security
   - No policy changes. Only owners can still read or update settings (existing owner-only rules).
   - The new function is read-only and returns a single non-sensitive word, so it is callable by everyone.
*/

ALTER TABLE business_settings ADD COLUMN IF NOT EXISTS holiday_mode text NOT NULL DEFAULT 'auto';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'business_settings_holiday_mode_check') THEN
    ALTER TABLE business_settings ADD CONSTRAINT business_settings_holiday_mode_check
      CHECK (holiday_mode IN ('auto', 'off', 'halloween', 'thanksgiving', 'christmas', 'easter'));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public_holiday_mode()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT holiday_mode FROM business_settings WHERE id = 1), 'auto');
$$;

REVOKE EXECUTE ON FUNCTION public_holiday_mode() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public_holiday_mode() TO anon, authenticated;
