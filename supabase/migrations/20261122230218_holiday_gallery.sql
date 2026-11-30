/*
# Holiday detail-work photo gallery

1. New Tables
- `holiday_gallery`: real photos of finished work, grouped by holiday theme.
  - `id` (uuid, primary key)
  - `holiday_id` (text, one of halloween, thanksgiving, christmas, easter)
  - `path` (text, file location in the holiday-gallery storage bucket, unique)
  - `caption` (text, up to 120 characters)
  - `vehicle` (text, optional, up to 60 characters)
  - `created_at` (timestamptz)
2. Storage
- New public bucket `holiday-gallery`: JPEG, PNG or WebP only, 10 MB limit per file.
3. Security
- RLS enabled. Anyone may view photos (they are published on the site).
- Only the business owner (public.is_owner()) may add, edit or remove rows or files.
- Grants: SELECT to anon/authenticated; INSERT/UPDATE/DELETE to authenticated (gated by owner policies).
4. Notes
- Idempotent; safe to re-run.
*/

CREATE TABLE IF NOT EXISTS public.holiday_gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_id text NOT NULL CHECK (holiday_id IN ('halloween','thanksgiving','christmas','easter')),
  path text NOT NULL UNIQUE CHECK (char_length(path) BETWEEN 1 AND 300),
  caption text NOT NULL DEFAULT '' CHECK (char_length(caption) <= 120),
  vehicle text NOT NULL DEFAULT '' CHECK (char_length(vehicle) <= 60),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS holiday_gallery_holiday_idx ON public.holiday_gallery (holiday_id, created_at DESC);

ALTER TABLE public.holiday_gallery ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.holiday_gallery TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.holiday_gallery TO authenticated;

DROP POLICY IF EXISTS "Public can view holiday gallery" ON public.holiday_gallery;
CREATE POLICY "Public can view holiday gallery" ON public.holiday_gallery FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Owner can add holiday gallery" ON public.holiday_gallery;
CREATE POLICY "Owner can add holiday gallery" ON public.holiday_gallery FOR INSERT
  TO authenticated WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can update holiday gallery" ON public.holiday_gallery;
CREATE POLICY "Owner can update holiday gallery" ON public.holiday_gallery FOR UPDATE
  TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can delete holiday gallery" ON public.holiday_gallery;
CREATE POLICY "Owner can delete holiday gallery" ON public.holiday_gallery FOR DELETE
  TO authenticated USING (public.is_owner());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('holiday-gallery', 'holiday-gallery', true, 10485760, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Owner can upload holiday gallery files" ON storage.objects;
CREATE POLICY "Owner can upload holiday gallery files" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'holiday-gallery' AND public.is_owner());

DROP POLICY IF EXISTS "Owner can read holiday gallery files" ON storage.objects;
CREATE POLICY "Owner can read holiday gallery files" ON storage.objects FOR SELECT
  TO authenticated USING (bucket_id = 'holiday-gallery' AND public.is_owner());

DROP POLICY IF EXISTS "Owner can update holiday gallery files" ON storage.objects;
CREATE POLICY "Owner can update holiday gallery files" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'holiday-gallery' AND public.is_owner()) WITH CHECK (bucket_id = 'holiday-gallery' AND public.is_owner());

DROP POLICY IF EXISTS "Owner can delete holiday gallery files" ON storage.objects;
CREATE POLICY "Owner can delete holiday gallery files" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'holiday-gallery' AND public.is_owner());
