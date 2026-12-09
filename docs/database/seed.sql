-- ==========================================
-- SEED - bootstrap the first (head) Barangay Administrator
-- ==========================================
-- Administrators cannot self-register (A1). To create the first one:
--   1. Supabase Dashboard > Authentication > Users > Add user (email + password, "Auto confirm" on).
--      The on_auth_user_created trigger creates a RESIDENT profile for it.
--   2. Replace the email below and run this file in the SQL Editor (as postgres).
-- After that, sign in as that account and provision other administrators from Admin > Users.
-- Test data must stay fictional.

BEGIN;
ALTER TABLE public.profiles DISABLE TRIGGER profiles_guard;

UPDATE public.profiles
   SET role = 'ADMINISTRATOR', full_name = 'Livelihood Desk Head'
 WHERE email = 'head.admin@raketcheck.test';

INSERT INTO public.administrators (admin_id, is_head_admin)
SELECT user_id, true FROM public.profiles WHERE email = 'head.admin@raketcheck.test'
ON CONFLICT (admin_id) DO UPDATE SET is_head_admin = true;

ALTER TABLE public.profiles ENABLE TRIGGER profiles_guard;
COMMIT;
