-- ==========================================
-- MIGRATION 002 - only for a database set up BEFORE this migration was merged
-- ==========================================
-- A new database gets this from setup.sql; do not run it there.
-- Run once in the Supabase SQL Editor on an existing database.
--
-- S5 step 3 / A4 "date is ahead": the bookings trigger now refuses a new booking whose preferred date and time
-- is in the past ("invalid schedule"). Before this, only the app checked it. Existing bookings are not touched,
-- and a booking whose date has passed can still be accepted, marked done and completed.

CREATE OR REPLACE FUNCTION private.bookings_status_flow() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'PENDING' OR NEW.worker_marked_done THEN
      RAISE EXCEPTION 'invalid status: a new booking starts as PENDING' USING ERRCODE = 'P0001';
    END IF;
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

  IF NEW.status = OLD.status AND NEW.worker_marked_done = OLD.worker_marked_done THEN
    RETURN NEW;   -- description/schedule edits are covered by column grants
  END IF;

  IF OLD.status = 'PENDING' AND NEW.status IN ('ACCEPTED', 'DECLINED') AND v_uid = OLD.worker_id AND NOT NEW.worker_marked_done THEN
    NULL;
  ELSIF OLD.status IN ('PENDING', 'ACCEPTED') AND NEW.status = 'CANCELLED' AND v_uid = OLD.resident_id
        AND NEW.worker_marked_done = OLD.worker_marked_done THEN
    NULL;
  ELSIF OLD.status = 'ACCEPTED' AND NEW.status = 'ACCEPTED' AND NOT OLD.worker_marked_done AND NEW.worker_marked_done
        AND v_uid = OLD.worker_id THEN
    NULL;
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
