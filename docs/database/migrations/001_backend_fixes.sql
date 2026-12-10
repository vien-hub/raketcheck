-- ==========================================
-- MIGRATION 001 - only for a database set up BEFORE 2026-12-10
-- ==========================================
-- A new database gets all of this from setup.sql; do not run it there.
-- Run once in the Supabase SQL Editor if you already ran the older schema.sql ... storage.sql.

-- Directory search matches part of a service name ("aircon" finds "Aircon cleaning").
CREATE OR REPLACE VIEW public.worker_directory WITH (security_invoker = true) AS
SELECT
  w.worker_id,
  p.full_name,
  p.purok_zone,
  w.trade_category,
  w.sub_services,
  w.service_rates,
  w.bio,
  w.reliability_score,
  w.completed_jobs,
  lower(array_to_string(w.sub_services, ' ')) AS services_text
FROM public.skilled_workers w
JOIN public.profiles p ON p.user_id = w.worker_id
WHERE w.verification_status = 'APPROVED'
  AND p.account_status = 'ACTIVE'
  AND p.role = 'SKILLED_WORKER';

-- Removing a portfolio photo from Storage also needs SELECT on its object row.
CREATE POLICY "signed-in users read photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'portfolio');
