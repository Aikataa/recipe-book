-- Supabase Storage Setup
-- Run this in your Supabase SQL Editor or use Storage API

-- ============================================
-- STORAGE BUCKET: recipe-images
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'recipe-images',
  'recipe-images',
  true,
  10485760, -- 10MB limit
  NULL -- All image types allowed
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STORAGE POLICIES
-- ============================================

-- Public read access
CREATE POLICY "Public can view recipe images"
  ON storage.objects FOR SELECT
  TO public
  USING (
    bucket_id = 'recipe-images'
  );

-- Authenticated users can upload
CREATE POLICY "Auth can upload recipe images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'recipe-images'
  );

-- Authenticated users can update/delete
CREATE POLICY "Auth can update recipe images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'recipe-images'
  )
  WITH CHECK (
    bucket_id = 'recipe-images'
  );

CREATE POLICY "Auth can delete recipe images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'recipe-images'
  );