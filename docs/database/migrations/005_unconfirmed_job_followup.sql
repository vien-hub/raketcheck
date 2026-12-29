-- ==========================================
-- MIGRATION 005 - only for a database set up BEFORE this migration was merged
-- ==========================================
-- A new database gets this from setup.sql; do not run it there.
-- Run once in the Supabase SQL Editor on an existing database, AFTER 002, 003 and 004.
--
-- A5 follow-up on a job the worker marked as done:
--   * bookings.worker_marked_done_at records when the worker marked it done (set only by the trigger), so the app
--     can remind the resident after 3 business days. A reminder only: nothing changes a booking by itself.
--   * report_target gets BOOKING, so the resident can report a job that is marked done but not finished.
--     report_subject() returns that booking's worker.

ALTER TYPE public.report_target ADD VALUE IF NOT EXISTS 'BOOKING';
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS worker_marked_done_at timestamptz;

-- Jobs already waiting for confirmation: the best record of when they were marked done is the last update.
-- Keep this BEFORE the function below: the new trigger keeps worker_marked_done_at unchanged on later updates.
UPDATE public.bookings SET worker_marked_done_at = updated_at
 WHERE worker_marked_done AND worker_marked_done_at IS NULL;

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
