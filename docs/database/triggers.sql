-- ==========================================
-- TRIGGERS AND FUNCTIONS - business rules from the sequence and activity diagrams
-- ==========================================
-- Run after schema.sql. Functions that must write rows the caller cannot write themselves live in schema
-- `private` as SECURITY DEFINER with a fixed search_path.

-- ---------- Helpers used by RLS (rls.sql) ----------
CREATE OR REPLACE FUNCTION private.my_role() RETURNS public.user_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT role FROM public.profiles WHERE user_id = auth.uid() AND account_status = 'ACTIVE'
$$;

CREATE OR REPLACE FUNCTION private.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(private.my_role() = 'ADMINISTRATOR', false)
$$;

CREATE OR REPLACE FUNCTION private.is_head_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT private.is_admin() AND coalesce(
    (SELECT is_head_admin FROM public.administrators WHERE admin_id = auth.uid()), false)
$$;

CREATE OR REPLACE FUNCTION private.write_audit(p_action text, p_table text, p_target uuid, p_details jsonb)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.audit_logs (actor_id, action, target_table, target_id, details)
  VALUES (auth.uid(), p_action, p_table, p_target, coalesce(p_details, '{}'::jsonb))
$$;

CREATE OR REPLACE FUNCTION private.touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;

CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER bookings_touch BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

-- ---------- A1 Register Account: "Create auth user; DB trigger inserts profile row with role (one step)" ----------
-- Only RESIDENT or SKILLED_WORKER can come from sign-up metadata; anything else becomes RESIDENT.
-- Administrators are created by the head administrator through the server (lib/data/admin-actions.ts),
-- which passes role = 'ADMINISTRATOR' with the service key; that path sets app_metadata.provisioned = true.
CREATE OR REPLACE FUNCTION private.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_meta jsonb := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
  v_role public.user_role := 'RESIDENT';
BEGIN
  IF v_meta->>'role' = 'SKILLED_WORKER' THEN
    v_role := 'SKILLED_WORKER';
  ELSIF v_meta->>'role' = 'ADMINISTRATOR' AND coalesce((NEW.raw_app_meta_data->>'provisioned')::boolean, false) THEN
    v_role := 'ADMINISTRATOR';
  END IF;

  INSERT INTO public.profiles (user_id, full_name, email, contact_number, purok_zone, role)
  VALUES (NEW.id,
          coalesce(nullif(trim(v_meta->>'full_name'), ''), split_part(NEW.email, '@', 1)),
          lower(NEW.email),
          coalesce(v_meta->>'contact_number', '09000000000'),
          coalesce(nullif(trim(v_meta->>'purok_zone'), ''), 'Unspecified'),
          v_role);

  IF v_role = 'SKILLED_WORKER' THEN
    INSERT INTO public.skilled_workers (worker_id) VALUES (NEW.id);
  ELSIF v_role = 'ADMINISTRATOR' THEN
    INSERT INTO public.administrators (admin_id, provisioned_by)
    VALUES (NEW.id, nullif(NEW.raw_app_meta_data->>'provisioned_by', '')::uuid);
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

-- ---------- Profiles: only an administrator changes role or account status (S7, S8) ----------
CREATE OR REPLACE FUNCTION private.guard_profile_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'locked column: email and user_id cannot be changed here' USING ERRCODE = 'P0001';
  END IF;

  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.account_status IS DISTINCT FROM OLD.account_status) THEN
    IF NOT private.is_admin() THEN
      RAISE EXCEPTION 'not allowed: only an administrator can change role or account status' USING ERRCODE = 'P0001';
    END IF;
    IF OLD.user_id = auth.uid() THEN
      RAISE EXCEPTION 'not allowed: administrators cannot change their own role or status' USING ERRCODE = 'P0001';
    END IF;
    IF NEW.role = 'ADMINISTRATOR' AND OLD.role <> 'ADMINISTRATOR' AND NOT private.is_head_admin() THEN
      RAISE EXCEPTION 'not allowed: only the head administrator can grant the administrator role' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  -- Keep the subtype row in step with the role (S8 Assign User Roles).
  IF NEW.role = 'SKILLED_WORKER' AND OLD.role <> 'SKILLED_WORKER' THEN
    INSERT INTO public.skilled_workers (worker_id) VALUES (NEW.user_id) ON CONFLICT DO NOTHING;
  ELSIF NEW.role = 'ADMINISTRATOR' AND OLD.role <> 'ADMINISTRATOR' THEN
    INSERT INTO public.administrators (admin_id, provisioned_by) VALUES (NEW.user_id, auth.uid()) ON CONFLICT DO NOTHING;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    PERFORM private.write_audit('ROLE_ASSIGNED', 'profiles', NEW.user_id,
      jsonb_build_object('from', OLD.role, 'to', NEW.role));
  END IF;
  IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
    PERFORM private.write_audit('ACCOUNT_' || NEW.account_status::text, 'profiles', NEW.user_id,
      jsonb_build_object('from', OLD.account_status, 'to', NEW.account_status));
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER profiles_guard BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.guard_profile_update();

-- ---------- Skilled workers: verification is the administrator's; score and job count are derived ----------
CREATE OR REPLACE FUNCTION private.guard_worker_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  -- Derived columns are written only by the functions below (they set this flag for their own statement).
  IF coalesce(current_setting('raketcheck.derived', true), '') <> 'on' AND
     (NEW.reliability_score IS DISTINCT FROM OLD.reliability_score OR NEW.completed_jobs IS DISTINCT FROM OLD.completed_jobs
      OR NEW.submitted_at IS DISTINCT FROM OLD.submitted_at) THEN
    RAISE EXCEPTION 'locked column: reliability_score, completed_jobs and submitted_at are computed' USING ERRCODE = 'P0001';
  END IF;

  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
     OR NEW.verification_remarks IS DISTINCT FROM OLD.verification_remarks THEN
    IF coalesce(current_setting('raketcheck.derived', true), '') = 'on' THEN
      RETURN NEW;                               -- re-submission resets to PENDING (below)
    END IF;
    IF NOT private.is_admin() THEN
      RAISE EXCEPTION 'not allowed: only an administrator reviews registrations' USING ERRCODE = 'P0001';
    END IF;
    IF OLD.verification_status <> 'PENDING' OR NEW.verification_status = 'PENDING' THEN
      RAISE EXCEPTION 'bad status change: % -> %', OLD.verification_status, NEW.verification_status USING ERRCODE = 'P0001';
    END IF;
    IF OLD.submitted_at IS NULL THEN
      RAISE EXCEPTION 'not submitted: the worker has not uploaded both documents' USING ERRCODE = 'P0001';
    END IF;
    IF NEW.verification_status = 'REJECTED' AND length(trim(coalesce(NEW.verification_remarks, ''))) = 0 THEN
      RAISE EXCEPTION 'remarks required: enter the reason for rejecting' USING ERRCODE = 'P0001';
    END IF;
    NEW.reviewed_by := auth.uid();
    NEW.reviewed_at := now();
    PERFORM private.write_audit('WORKER_' || NEW.verification_status::text, 'skilled_workers', NEW.worker_id,
      jsonb_build_object('remarks', NEW.verification_remarks));
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER skilled_workers_guard BEFORE UPDATE ON public.skilled_workers
  FOR EACH ROW EXECUTE FUNCTION private.guard_worker_update();

-- ---------- A3 Upload ID and Barangay Clearance: both present -> status PENDING, submitted ----------
CREATE OR REPLACE FUNCTION private.on_document_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_count int;
BEGIN
  SELECT count(*) INTO v_count FROM public.verification_documents WHERE worker_id = NEW.worker_id;
  IF v_count = 2 THEN
    PERFORM set_config('raketcheck.derived', 'on', true);
    UPDATE public.skilled_workers
       SET verification_status = 'PENDING', verification_remarks = NULL,
           reviewed_by = NULL, reviewed_at = NULL, submitted_at = now()
     WHERE worker_id = NEW.worker_id;
    PERFORM set_config('raketcheck.derived', 'off', true);
    PERFORM private.write_audit('DOCUMENTS_SUBMITTED', 'skilled_workers', NEW.worker_id, '{}'::jsonb);
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER verification_documents_submitted AFTER INSERT OR UPDATE ON public.verification_documents
  FOR EACH ROW EXECUTE FUNCTION private.on_document_change();

-- ---------- A8 Manage Profile and Portfolio: at most 3 photos ----------
CREATE OR REPLACE FUNCTION private.limit_portfolio() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF (SELECT count(*) FROM public.portfolio_photos WHERE worker_id = NEW.worker_id) >= 3 THEN
    RAISE EXCEPTION 'portfolio full: up to 3 photos' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER portfolio_photos_limit BEFORE INSERT ON public.portfolio_photos
  FOR EACH ROW EXECUTE FUNCTION private.limit_portfolio();

-- ---------- S5/S6/A4-A6 Booking life cycle (same rules as lib/domain/booking.ts) ----------
CREATE OR REPLACE FUNCTION private.bookings_status_flow() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'PENDING' OR NEW.worker_marked_done THEN
      RAISE EXCEPTION 'invalid status: a new booking starts as PENDING' USING ERRCODE = 'P0001';
    END IF;
    NEW.worker_marked_done_at := NULL;
    -- S5 step 3 / A4 "date is ahead" (same rule as isFutureSchedule in lib/domain/booking.ts). Checked only on
    -- insert, so a booking whose date has passed can still be accepted, marked done and completed.
    IF NEW.preferred_schedule < now() THEN
      RAISE EXCEPTION 'invalid schedule: the preferred date and time must be in the future' USING ERRCODE = 'P0001';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.worker_directory d WHERE d.worker_id = NEW.worker_id) THEN
      RAISE EXCEPTION 'not bookable: the worker is not Barangay-Verified or not active' USING ERRCODE = 'P0001';
    END IF;
    PERFORM private.write_audit('BOOKING_REQUESTED', 'bookings', NEW.booking_id, '{}'::jsonb);
    RETURN NEW;
  END IF;

  IF NEW.resident_id <> OLD.resident_id OR NEW.worker_id <> OLD.worker_id OR NEW.created_at <> OLD.created_at THEN
    RAISE EXCEPTION 'locked column: booking parties cannot change' USING ERRCODE = 'P0001';
  END IF;
  IF OLD.status IN ('DECLINED', 'CANCELLED', 'COMPLETED') THEN
    RAISE EXCEPTION 'booking locked: % is final', OLD.status USING ERRCODE = 'P0001';
  END IF;

  NEW.worker_marked_done_at := OLD.worker_marked_done_at;   -- only this trigger sets it (below)
  IF NEW.status = OLD.status AND NEW.worker_marked_done = OLD.worker_marked_done THEN
    RETURN NEW;   -- description/schedule edits are covered by column grants
  END IF;

  IF OLD.status = 'PENDING' AND NEW.status IN ('ACCEPTED', 'DECLINED') AND v_uid = OLD.worker_id AND NOT NEW.worker_marked_done THEN
    NULL;
  -- A6 cancel: only before the worker marks the job as done (same rule as applyBookingAction in lib/domain/booking.ts)
  ELSIF OLD.status IN ('PENDING', 'ACCEPTED') AND NEW.status = 'CANCELLED' AND v_uid = OLD.resident_id
        AND NOT OLD.worker_marked_done AND NOT NEW.worker_marked_done THEN
    NULL;
  ELSIF OLD.status = 'ACCEPTED' AND NEW.status = 'ACCEPTED' AND NOT OLD.worker_marked_done AND NEW.worker_marked_done
        AND v_uid = OLD.worker_id THEN
    NEW.worker_marked_done_at := now();   -- A5 reminder: 3 business days after this, the resident is reminded
  ELSIF OLD.status = 'ACCEPTED' AND NEW.status = 'COMPLETED' AND OLD.worker_marked_done AND NEW.worker_marked_done
        AND v_uid = OLD.resident_id THEN
    NULL;
  ELSE
    RAISE EXCEPTION 'bad status change: % -> % (done %)', OLD.status, NEW.status, NEW.worker_marked_done USING ERRCODE = 'P0001';
  END IF;

  PERFORM private.write_audit(
    CASE WHEN NEW.status <> OLD.status THEN 'BOOKING_' || NEW.status::text ELSE 'BOOKING_MARKED_DONE' END,
    'bookings', NEW.booking_id, jsonb_build_object('from', OLD.status, 'to', NEW.status));

  -- A5: "Set status = Completed; add to completed-job count; log change"
  IF NEW.status = 'COMPLETED' THEN
    PERFORM set_config('raketcheck.derived', 'on', true);
    UPDATE public.skilled_workers SET completed_jobs = completed_jobs + 1 WHERE worker_id = NEW.worker_id;
    PERFORM set_config('raketcheck.derived', 'off', true);
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER bookings_flow BEFORE INSERT OR UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION private.bookings_status_flow();

-- ---------- A5 Rate Worker: owner, completed, once; then recompute reliability ----------
-- Bayesian average with 3 prior ratings of 3 stars. KEEP IN SYNC with lib/domain/rating.ts.
CREATE OR REPLACE FUNCTION private.recompute_reliability(p_worker uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_sum numeric; v_n int;
BEGIN
  SELECT coalesce(sum(r.stars), 0), count(*) INTO v_sum, v_n
    FROM public.ratings r
   WHERE r.worker_id = p_worker;
  PERFORM set_config('raketcheck.derived', 'on', true);
  UPDATE public.skilled_workers
     SET reliability_score = CASE WHEN v_n = 0 THEN 0 ELSE round((3 * 3 + v_sum) / (3 + v_n), 2) END
   WHERE worker_id = p_worker;
  PERFORM set_config('raketcheck.derived', 'off', true);
END $$;

CREATE OR REPLACE FUNCTION private.ratings_rules() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_booking public.bookings%ROWTYPE;
BEGIN
  SELECT * INTO v_booking FROM public.bookings WHERE booking_id = NEW.booking_id;
  IF v_booking.resident_id IS DISTINCT FROM auth.uid() OR v_booking.status <> 'COMPLETED' THEN
    RAISE EXCEPTION 'not allowed: only the resident of a completed booking can rate it' USING ERRCODE = 'P0001';
  END IF;
  NEW.worker_id := v_booking.worker_id;
  NEW.created_at := now();
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION private.ratings_after() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM private.recompute_reliability(NEW.worker_id);
  PERFORM private.write_audit('RATING_ADDED', 'ratings', NEW.rating_id, jsonb_build_object('stars', NEW.stars));
  RETURN NULL;
END $$;

CREATE TRIGGER ratings_rules BEFORE INSERT ON public.ratings
  FOR EACH ROW EXECUTE FUNCTION private.ratings_rules();
CREATE TRIGGER ratings_after AFTER INSERT ON public.ratings
  FOR EACH ROW EXECUTE FUNCTION private.ratings_after();

-- ---------- S7/A7 Report Profile or Review and Suspend Account ----------
CREATE OR REPLACE FUNCTION private.reports_rules() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'OPEN'; NEW.resolved_by := NULL; NEW.resolved_at := NULL; NEW.resolution := NULL;
    IF NEW.target_type = 'PROFILE' AND NOT EXISTS (SELECT 1 FROM public.skilled_workers WHERE worker_id = NEW.target_id) THEN
      RAISE EXCEPTION 'unknown target: no such worker profile' USING ERRCODE = 'P0001';
    ELSIF NEW.target_type = 'REVIEW' AND NOT EXISTS (SELECT 1 FROM public.ratings WHERE rating_id = NEW.target_id) THEN
      RAISE EXCEPTION 'unknown target: no such review' USING ERRCODE = 'P0001';
    -- A5: a resident reports a job the worker marked as done but that is not finished. Only their own booking,
    -- only while it waits for their confirmation (same rule as canReportJob in lib/domain/booking.ts).
    ELSIF NEW.target_type = 'BOOKING' AND NOT EXISTS (
            SELECT 1 FROM public.bookings b
             WHERE b.booking_id = NEW.target_id AND b.resident_id = NEW.reporter_id
               AND b.status = 'ACCEPTED' AND b.worker_marked_done) THEN
      RAISE EXCEPTION 'unknown target: no such booking waiting for your confirmation' USING ERRCODE = 'P0001';
    END IF;
    PERFORM private.write_audit('REPORT_FILED', 'reports', NEW.report_id,
      jsonb_build_object('target_type', NEW.target_type, 'target_id', NEW.target_id));
    RETURN NEW;
  END IF;

  IF OLD.status <> 'OPEN' THEN
    RAISE EXCEPTION 'report locked: already %', OLD.status USING ERRCODE = 'P0001';
  END IF;
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'not allowed: only an administrator resolves reports' USING ERRCODE = 'P0001';
  END IF;
  IF NEW.status = 'OPEN' THEN RETURN NEW; END IF;
  NEW.resolved_by := auth.uid();
  NEW.resolved_at := now();
  PERFORM private.write_audit('REPORT_' || NEW.status::text, 'reports', NEW.report_id,
    jsonb_build_object('resolution', NEW.resolution));
  RETURN NEW;
END $$;

CREATE TRIGGER reports_rules BEFORE INSERT OR UPDATE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION private.reports_rules();

-- Who a report is about (the account that "Suspend the related account" acts on): the owner of a reported
-- profile, the AUTHOR of a reported review (the resident who booked), never the worker the review is about,
-- or the worker of a reported booking (BOOKING is the ELSE branch, so this compiles before the enum value commits).
CREATE OR REPLACE FUNCTION public.report_subject(p_report uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE r.target_type
           WHEN 'PROFILE' THEN r.target_id
           WHEN 'REVIEW' THEN (SELECT b.resident_id
                                 FROM public.ratings ra JOIN public.bookings b ON b.booking_id = ra.booking_id
                                WHERE ra.rating_id = r.target_id)
           ELSE (SELECT b.worker_id FROM public.bookings b WHERE b.booking_id = r.target_id)
         END
    FROM public.reports r
   WHERE r.report_id = p_report AND private.is_admin()
$$;

-- ---------- S9 View Analytics Dashboard ----------
CREATE OR REPLACE FUNCTION public.dashboard_stats() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;
  RETURN jsonb_build_object(
    'residents',        (SELECT count(*) FROM public.profiles WHERE role = 'RESIDENT'),
    'workers',          (SELECT count(*) FROM public.profiles WHERE role = 'SKILLED_WORKER'),
    'verified_workers', (SELECT count(*) FROM public.skilled_workers WHERE verification_status = 'APPROVED'),
    'pending_verifications', (SELECT count(*) FROM public.skilled_workers WHERE verification_status = 'PENDING' AND submitted_at IS NOT NULL),
    'open_reports',     (SELECT count(*) FROM public.reports WHERE status = 'OPEN'),
    'suspended_accounts', (SELECT count(*) FROM public.profiles WHERE account_status = 'SUSPENDED'),
    'bookings_by_status', (SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
                             FROM (SELECT status, count(*) n FROM public.bookings GROUP BY status) s),
    'workers_by_trade',   (SELECT coalesce(jsonb_object_agg(trade_category, n), '{}'::jsonb)
                             FROM (SELECT trade_category, count(*) n FROM public.skilled_workers
                                    WHERE verification_status = 'APPROVED' AND trade_category IS NOT NULL
                                    GROUP BY trade_category) t),
    'average_rating',     (SELECT round(avg(stars)::numeric, 2) FROM public.ratings)
  );
END $$;

-- ---------- Audit log is append-only, for everyone ----------
CREATE OR REPLACE FUNCTION private.audit_append_only() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN RAISE EXCEPTION 'audit log is append-only' USING ERRCODE = 'P0001'; END $$;

CREATE TRIGGER audit_logs_append_only BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION private.audit_append_only();
