-- ==========================================
-- ROW LEVEL SECURITY AND GRANTS
-- ==========================================
-- Run after triggers.sql. The app always talks to the database with the signed-in user's session
-- (anon key + JWT), so these policies are the real gatekeeper; proxy.ts only guides navigation.
-- anon gets nothing. Column grants keep derived and reviewer columns out of the client's reach.

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.my_role(), private.is_admin(), private.is_head_admin() TO authenticated;
REVOKE ALL ON FUNCTION public.dashboard_stats(), public.report_subject(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dashboard_stats(), public.report_subject(uuid) TO authenticated;

ALTER TABLE public.profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skilled_workers        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.administrators         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_photos       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs             ENABLE ROW LEVEL SECURITY;

-- ---------- profiles ----------
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, contact_number, purok_zone, role, account_status) ON public.profiles TO authenticated;

-- Own row; administrators see everyone; anyone signed in sees the public card of a verified worker and the
-- residents they have bookings with (name and purok on the booking screens).
CREATE POLICY profiles_select ON public.profiles FOR SELECT TO authenticated USING (
  user_id = auth.uid()
  OR private.is_admin()
  OR EXISTS (SELECT 1 FROM public.skilled_workers w WHERE w.worker_id = profiles.user_id AND w.verification_status = 'APPROVED')
  OR EXISTS (SELECT 1 FROM public.bookings b WHERE b.resident_id = profiles.user_id AND b.worker_id = auth.uid())
);
CREATE POLICY profiles_update_self ON public.profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY profiles_update_admin ON public.profiles FOR UPDATE TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

-- ---------- skilled_workers ----------
GRANT SELECT ON public.skilled_workers TO authenticated;
GRANT UPDATE (trade_category, sub_services, service_rates, bio, verification_status, verification_remarks)
  ON public.skilled_workers TO authenticated;

CREATE POLICY workers_select ON public.skilled_workers FOR SELECT TO authenticated USING (
  worker_id = auth.uid() OR private.is_admin() OR verification_status = 'APPROVED'
  OR EXISTS (SELECT 1 FROM public.bookings b WHERE b.worker_id = skilled_workers.worker_id AND b.resident_id = auth.uid())
);
CREATE POLICY workers_update_self ON public.skilled_workers FOR UPDATE TO authenticated
  USING (worker_id = auth.uid()) WITH CHECK (worker_id = auth.uid());
CREATE POLICY workers_update_admin ON public.skilled_workers FOR UPDATE TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

GRANT SELECT ON public.worker_directory TO authenticated;

-- ---------- administrators ----------
GRANT SELECT ON public.administrators TO authenticated;
CREATE POLICY administrators_select ON public.administrators FOR SELECT TO authenticated USING (private.is_admin());

-- ---------- verification_documents (private: owner and administrators only) ----------
GRANT SELECT, INSERT ON public.verification_documents TO authenticated;
GRANT UPDATE (file_path, consent_at, uploaded_at) ON public.verification_documents TO authenticated;
CREATE POLICY documents_select ON public.verification_documents FOR SELECT TO authenticated
  USING (worker_id = auth.uid() OR private.is_admin());
CREATE POLICY documents_insert ON public.verification_documents FOR INSERT TO authenticated
  WITH CHECK (worker_id = auth.uid() AND private.my_role() = 'SKILLED_WORKER');
CREATE POLICY documents_update ON public.verification_documents FOR UPDATE TO authenticated
  USING (worker_id = auth.uid()) WITH CHECK (worker_id = auth.uid());

-- ---------- portfolio_photos ----------
GRANT SELECT, INSERT, DELETE ON public.portfolio_photos TO authenticated;
CREATE POLICY photos_select ON public.portfolio_photos FOR SELECT TO authenticated USING (true);
CREATE POLICY photos_insert ON public.portfolio_photos FOR INSERT TO authenticated
  WITH CHECK (worker_id = auth.uid() AND private.my_role() = 'SKILLED_WORKER');
CREATE POLICY photos_delete ON public.portfolio_photos FOR DELETE TO authenticated USING (worker_id = auth.uid());

-- ---------- bookings ----------
GRANT SELECT ON public.bookings TO authenticated;
GRANT INSERT (worker_id, resident_id, service_description, preferred_schedule) ON public.bookings TO authenticated;
GRANT UPDATE (status, worker_marked_done) ON public.bookings TO authenticated;
CREATE POLICY bookings_select ON public.bookings FOR SELECT TO authenticated
  USING (resident_id = auth.uid() OR worker_id = auth.uid() OR private.is_admin());
CREATE POLICY bookings_insert ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (resident_id = auth.uid() AND private.my_role() = 'RESIDENT');
CREATE POLICY bookings_update ON public.bookings FOR UPDATE TO authenticated
  USING (resident_id = auth.uid() OR worker_id = auth.uid())
  WITH CHECK (resident_id = auth.uid() OR worker_id = auth.uid());

-- ---------- ratings (public reviews of verified workers) ----------
GRANT SELECT ON public.ratings TO authenticated;
GRANT INSERT (booking_id, stars, comment) ON public.ratings TO authenticated;
CREATE POLICY ratings_select ON public.ratings FOR SELECT TO authenticated USING (true);
CREATE POLICY ratings_insert ON public.ratings FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.bookings b WHERE b.booking_id = ratings.booking_id AND b.resident_id = auth.uid())
);

-- ---------- reports ----------
GRANT SELECT ON public.reports TO authenticated;
GRANT INSERT (reporter_id, target_type, target_id, reason) ON public.reports TO authenticated;
GRANT UPDATE (status, resolution) ON public.reports TO authenticated;
CREATE POLICY reports_select ON public.reports FOR SELECT TO authenticated
  USING (reporter_id = auth.uid() OR private.is_admin());
CREATE POLICY reports_insert ON public.reports FOR INSERT TO authenticated
  WITH CHECK (reporter_id = auth.uid() AND private.my_role() = 'RESIDENT');
CREATE POLICY reports_update ON public.reports FOR UPDATE TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

-- ---------- audit_logs (read by administrators; written only by SECURITY DEFINER triggers) ----------
GRANT SELECT ON public.audit_logs TO authenticated;
CREATE POLICY audit_select ON public.audit_logs FOR SELECT TO authenticated USING (private.is_admin());
