-- ==========================================
-- MIGRATION 003 - only for a database set up BEFORE this migration was merged
-- ==========================================
-- A new database gets this from setup.sql; do not run it there.
-- Run once in the Supabase SQL Editor on an existing database.
--
-- S7/A7 "Suspend the related account": for a reported REVIEW, report_subject now returns the review's author (the
-- resident of the booking), not the worker the review is about. Reported profiles are unchanged.

-- Who a report is about (the account that "Suspend the related account" acts on): the owner of a reported
-- profile, or the AUTHOR of a reported review (the resident who booked), never the worker the review is about.
CREATE OR REPLACE FUNCTION public.report_subject(p_report uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE r.target_type
           WHEN 'PROFILE' THEN r.target_id
           ELSE (SELECT b.resident_id
                   FROM public.ratings ra JOIN public.bookings b ON b.booking_id = ra.booking_id
                  WHERE ra.rating_id = r.target_id)
         END
    FROM public.reports r
   WHERE r.report_id = p_report AND private.is_admin()
$$;
