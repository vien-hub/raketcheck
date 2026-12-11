-- ==========================================
-- STORAGE BUCKETS AND POLICIES
-- ==========================================
-- verification-docs: PRIVATE. A3 "Store files in private bucket"; administrators view them through short-lived
--                    signed URLs (S3 / VerificationDocument.getSignedUrl()). Object path: <worker_id>/<type>.<ext>
-- portfolio:         public read (photos are shown on the worker profile). Object path: <worker_id>/<uuid>.<ext>
-- Same type and size limits as lib/domain/uploads.ts.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES
  ('verification-docs', 'verification-docs', false, 5242880, ARRAY['image/jpeg', 'image/png', 'application/pdf']),
  ('portfolio',         'portfolio',         true,  5242880, ARRAY['image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "workers upload own documents" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "workers replace own documents" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "owner and admins read documents" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'verification-docs'
         AND ((storage.foldername(name))[1] = auth.uid()::text OR private.is_admin()));

CREATE POLICY "workers upload own photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portfolio' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "workers delete own photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'portfolio' AND (storage.foldername(name))[1] = auth.uid()::text);
-- Listing, replacing and removing objects also need SELECT (Supabase Storage checks it), so signed-in users may
-- read the portfolio bucket's object rows; the photos themselves are public anyway.
CREATE POLICY "signed-in users read photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'portfolio');
