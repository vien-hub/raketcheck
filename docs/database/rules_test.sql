-- End-to-end test of the business rules in triggers.sql and rls.sql on a LOCAL database (see README.md).
-- Walks the main flow: register -> upload documents -> approve -> book -> accept -> mark done -> confirm -> rate
-- -> report -> suspend, plus the refusals. Every "ok ..." NOTICE is a passed check; a "FAIL" NOTICE is a bug.
\set ON_ERROR_STOP 1
INSERT INTO auth.users (id, email, raw_user_meta_data, raw_app_meta_data) VALUES
 ('00000000-0000-0000-0000-00000000000a', 'head.admin@raketcheck.test', '{"full_name":"Head","contact_number":"09170000001","purok_zone":"Hall"}', '{}'),
 ('00000000-0000-0000-0000-00000000000b', 'res@raketcheck.test', '{"full_name":"Rosa Resident","contact_number":"09170000002","purok_zone":"Purok 1","role":"RESIDENT"}', '{}'),
 ('00000000-0000-0000-0000-00000000000c', 'wrk@raketcheck.test', '{"full_name":"Willy Worker","contact_number":"09170000003","purok_zone":"Purok 2","role":"SKILLED_WORKER"}', '{}'),
 ('00000000-0000-0000-0000-00000000000d', 'sneaky@raketcheck.test', '{"full_name":"Sneaky","contact_number":"09170000004","purok_zone":"P","role":"ADMINISTRATOR"}', '{}');
\ir seed.sql
SELECT email, role FROM profiles ORDER BY email;

SET ROLE authenticated;
-- worker fills profile and uploads docs
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);
UPDATE skilled_workers SET trade_category='PLUMBING_WATERWORKS', sub_services='{Pipe repair}', service_rates='500/visit' WHERE worker_id=auth.uid();
INSERT INTO verification_documents (worker_id, document_type, file_path, consent_at) VALUES (auth.uid(),'GOVERNMENT_ID','c/gov.pdf',now());
INSERT INTO verification_documents (worker_id, document_type, file_path, consent_at) VALUES (auth.uid(),'BARANGAY_CLEARANCE','c/brgy.pdf',now());
SELECT verification_status, submitted_at IS NOT NULL AS submitted FROM skilled_workers;
-- worker cannot approve self
DO $$ BEGIN UPDATE skilled_workers SET verification_status='APPROVED' WHERE worker_id=auth.uid(); RAISE NOTICE 'FAIL: self-approve allowed'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok self-approve blocked: %', SQLERRM; END $$;
DO $$ BEGIN UPDATE skilled_workers SET reliability_score=5 WHERE worker_id=auth.uid(); RAISE NOTICE 'FAIL: score edit'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok score locked: %', SQLERRM; END $$;

-- admin approves
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
UPDATE skilled_workers SET verification_status='APPROVED' WHERE worker_id='00000000-0000-0000-0000-00000000000c';
SELECT verification_status, reviewed_by IS NOT NULL AS reviewed FROM skilled_workers;

-- resident books
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
SELECT full_name, reliability_score FROM worker_directory;
DO $$ BEGIN INSERT INTO bookings (resident_id, worker_id, service_description, preferred_schedule) VALUES (auth.uid(), '00000000-0000-0000-0000-00000000000c', 'Yesterday job', now() - interval '1 day'); RAISE NOTICE 'FAIL: past schedule accepted'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok past schedule blocked: %', SQLERRM; END $$;
INSERT INTO bookings (resident_id, worker_id, service_description, preferred_schedule) VALUES (auth.uid(), '00000000-0000-0000-0000-00000000000c', 'Leaking sink pipe', now() + interval '1 day');
DO $$ BEGIN UPDATE bookings SET status='ACCEPTED'; RAISE NOTICE 'FAIL: resident accepted'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok resident cannot accept: %', SQLERRM; END $$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);
SELECT full_name FROM profiles WHERE user_id='00000000-0000-0000-0000-00000000000b';
UPDATE bookings SET status='ACCEPTED';
UPDATE bookings SET worker_marked_done=true;
SELECT worker_marked_done_at IS NOT NULL AS marked_done_time_set FROM bookings;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
DO $$ BEGIN UPDATE bookings SET status='CANCELLED'; RAISE NOTICE 'FAIL: cancel after marked done'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok cancel after marked done blocked: %', SQLERRM; END $$;
-- A5 follow-up: the resident reports the job marked done; the report is about the worker (c)
INSERT INTO reports (reporter_id, target_type, target_id, reason) SELECT auth.uid(), 'BOOKING', booking_id, 'Marked as done but the job is not finished' FROM bookings;
UPDATE bookings SET status='COMPLETED';
DO $$ BEGIN INSERT INTO reports (reporter_id, target_type, target_id, reason) SELECT auth.uid(), 'BOOKING', booking_id, 'Other' FROM bookings; RAISE NOTICE 'FAIL: reported a completed job'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok completed job cannot be reported: %', SQLERRM; END $$;
INSERT INTO ratings (booking_id, stars, comment) SELECT booking_id, 5, 'Great' FROM bookings;
DO $$ BEGIN INSERT INTO ratings (booking_id, stars) SELECT booking_id, 4 FROM bookings; RAISE NOTICE 'FAIL: double rating'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok double rating blocked: %', SQLERRM; END $$;
DO $$ BEGIN UPDATE bookings SET status='CANCELLED'; RAISE NOTICE 'FAIL: cancel completed'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok cancel completed blocked: %', SQLERRM; END $$;
SELECT reliability_score, completed_jobs FROM worker_directory;
DO $$ BEGIN UPDATE profiles SET role='ADMINISTRATOR' WHERE user_id=auth.uid(); RAISE NOTICE 'FAIL: self escalate'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok self escalate blocked: %', SQLERRM; END $$;
SELECT count(*) AS audit_visible_to_resident FROM audit_logs;
INSERT INTO reports (reporter_id, target_type, target_id, reason) SELECT auth.uid(), 'REVIEW', rating_id, 'Offensive or false review' FROM ratings;

-- admin suspends via report
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
-- a reported booking (A5) is about its worker (c); dismiss it so only the review report is left open
SELECT report_subject(report_id) = '00000000-0000-0000-0000-00000000000c' AS booking_report_is_about_worker FROM reports WHERE target_type='BOOKING';
UPDATE reports SET status='DISMISSED', resolution='work finished after follow-up' WHERE target_type='BOOKING';
-- a reported review's subject is its author (resident b), not the reviewed worker (c)
SELECT report_subject(report_id) = '00000000-0000-0000-0000-00000000000b' AS subject_is_review_author FROM reports WHERE target_type='REVIEW';
UPDATE profiles SET account_status='SUSPENDED' WHERE user_id=(SELECT report_subject(report_id) FROM reports WHERE target_type='REVIEW');
UPDATE reports SET status='RESOLVED', resolution='confirmed' WHERE target_type='REVIEW';
SELECT status, resolved_by IS NOT NULL AS by FROM reports;
SELECT account_status AS review_author_status, (SELECT account_status FROM profiles WHERE user_id='00000000-0000-0000-0000-00000000000c') AS reviewed_worker_status FROM profiles WHERE user_id='00000000-0000-0000-0000-00000000000b';
-- a suspended worker leaves the directory (then resident b is reactivated for the checks below)
UPDATE profiles SET account_status='SUSPENDED' WHERE user_id='00000000-0000-0000-0000-00000000000c';
SELECT count(*) AS directory_after_suspend FROM worker_directory;
UPDATE profiles SET account_status='ACTIVE' WHERE user_id='00000000-0000-0000-0000-00000000000b';
SELECT dashboard_stats();
SELECT action FROM audit_logs ORDER BY log_id;
DO $$ BEGIN DELETE FROM audit_logs; RAISE NOTICE 'checked delete'; EXCEPTION WHEN others THEN RAISE NOTICE 'ok audit delete blocked: %', SQLERRM; END $$;

-- re-upload is a plain UPDATE of the allowed columns (uploadDocuments); partial service search (services_text)
RESET ROLE;
INSERT INTO auth.users (id, email, raw_user_meta_data, raw_app_meta_data) VALUES ('00000000-0000-0000-0000-0000000000ee','w2@raketcheck.test','{"full_name":"W Two","contact_number":"09170000009","purok_zone":"P","role":"SKILLED_WORKER"}','{}');
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000ee', false);
UPDATE skilled_workers SET trade_category='ELECTRICAL_APPLIANCE_REPAIR', sub_services='{Aircon cleaning,Fan repair}', service_rates='x' WHERE worker_id=auth.uid();
INSERT INTO verification_documents (worker_id, document_type, file_path, consent_at) VALUES (auth.uid(),'GOVERNMENT_ID','a/government_id.pdf',now());
INSERT INTO verification_documents (worker_id, document_type, file_path, consent_at) VALUES (auth.uid(),'BARANGAY_CLEARANCE','a/barangay_clearance.pdf',now());
-- re-upload = plain UPDATE of the allowed columns (what uploadDocuments now does)
UPDATE verification_documents SET file_path='a/government_id.png', consent_at=now(), uploaded_at=now() WHERE worker_id=auth.uid() AND document_type='GOVERNMENT_ID';
SELECT verification_status, submitted_at IS NOT NULL AS submitted FROM skilled_workers WHERE worker_id=auth.uid();
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
UPDATE skilled_workers SET verification_status='APPROVED' WHERE worker_id='00000000-0000-0000-0000-0000000000ee';
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
DO $$ BEGIN IF EXISTS (SELECT 1 FROM worker_directory WHERE services_text ILIKE '%aircon%') THEN RAISE NOTICE 'ok partial service search'; ELSE RAISE NOTICE 'FAIL: partial service search'; END IF; END $$;
