/*
# Background videos and editable holiday messages

1. Plain-English summary
   - Owners can upload their own looping background videos for each scene on the site.
   - Owners can rewrite the holiday greeting (headline, message, button label) for each holiday.
   - Visitors can see both, because they appear on the public website.

2. New tables
   - `scene_videos`: one row per background scene that has a video.
     - `scene_id` (text, primary key): showroom, lakeside, platform, atelier or sunset.
     - `path` (text): where the video file is stored.
     - `updated_at` (timestamptz).
   - `holiday_messages`: owner-written greeting per holiday.
     - `holiday_id` (text, primary key): halloween, thanksgiving, christmas or easter.
     - `headline`, `message`, `cta_label` (text, with length limits).
     - `updated_at` (timestamptz).

3. New storage
   - Bucket `scene-videos`: public to view (these are public website backgrounds),
     limited to MP4/WebM video files up to 50 MB.

4. Security
   - RLS on both tables. Everyone can read (the content is shown publicly on the site).
   - Only owners (is_owner()) can add, change or remove rows.
   - Only owners can upload, replace or delete files in the `scene-videos` bucket.
*/

CREATE TABLE IF NOT EXISTS scene_videos (
  scene_id text PRIMARY KEY CHECK (scene_id IN ('showroom', 'lakeside', 'platform', 'atelier', 'sunset')),
  path text NOT NULL CHECK (char_length(path) BETWEEN 1 AND 300),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE scene_videos ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON scene_videos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON scene_videos TO authenticated;

DROP POLICY IF EXISTS "Anyone can view scene videos" ON scene_videos;
CREATE POLICY "Anyone can view scene videos" ON scene_videos FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Owners can add scene videos" ON scene_videos;
CREATE POLICY "Owners can add scene videos" ON scene_videos FOR INSERT
  TO authenticated WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can update scene videos" ON scene_videos;
CREATE POLICY "Owners can update scene videos" ON scene_videos FOR UPDATE
  TO authenticated USING (is_owner()) WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can remove scene videos" ON scene_videos;
CREATE POLICY "Owners can remove scene videos" ON scene_videos FOR DELETE
  TO authenticated USING (is_owner());

CREATE TABLE IF NOT EXISTS holiday_messages (
  holiday_id text PRIMARY KEY CHECK (holiday_id IN ('halloween', 'thanksgiving', 'christmas', 'easter')),
  headline text NOT NULL CHECK (char_length(headline) BETWEEN 1 AND 80),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 220),
  cta_label text NOT NULL CHECK (char_length(cta_label) BETWEEN 1 AND 40),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE holiday_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON holiday_messages TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON holiday_messages TO authenticated;

DROP POLICY IF EXISTS "Anyone can view holiday messages" ON holiday_messages;
CREATE POLICY "Anyone can view holiday messages" ON holiday_messages FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Owners can add holiday messages" ON holiday_messages;
CREATE POLICY "Owners can add holiday messages" ON holiday_messages FOR INSERT
  TO authenticated WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can update holiday messages" ON holiday_messages;
CREATE POLICY "Owners can update holiday messages" ON holiday_messages FOR UPDATE
  TO authenticated USING (is_owner()) WITH CHECK (is_owner());

DROP POLICY IF EXISTS "Owners can remove holiday messages" ON holiday_messages;
CREATE POLICY "Owners can remove holiday messages" ON holiday_messages FOR DELETE
  TO authenticated USING (is_owner());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('scene-videos', 'scene-videos', true, 52428800, ARRAY['video/mp4', 'video/webm'])
ON CONFLICT (id) DO UPDATE
  SET public = true, file_size_limit = 52428800, allowed_mime_types = ARRAY['video/mp4', 'video/webm'];

DROP POLICY IF EXISTS "Owners can upload scene videos" ON storage.objects;
CREATE POLICY "Owners can upload scene videos" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'scene-videos' AND public.is_owner());

DROP POLICY IF EXISTS "Owners can view scene video files" ON storage.objects;
CREATE POLICY "Owners can view scene video files" ON storage.objects FOR SELECT
  TO authenticated USING (bucket_id = 'scene-videos' AND public.is_owner());

DROP POLICY IF EXISTS "Owners can replace scene videos" ON storage.objects;
CREATE POLICY "Owners can replace scene videos" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'scene-videos' AND public.is_owner())
  WITH CHECK (bucket_id = 'scene-videos' AND public.is_owner());

DROP POLICY IF EXISTS "Owners can delete scene videos" ON storage.objects;
CREATE POLICY "Owners can delete scene videos" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'scene-videos' AND public.is_owner());
