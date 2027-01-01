-- ==========================================
-- SCHEMA (PostgreSQL / Supabase) - RaketCheck domain model, 9 tables
-- ==========================================
-- Built from Class Diagram C1 (docs/diagrams/RaketCheck_UML_Diagrams.pdf, page 22).
-- Run order: schema.sql -> triggers.sql -> rls.sql -> storage.sql -> seed.sql (see README.md).
--
-- Class -> table mapping
--   UserAccount (abstract)  -> profiles             (one row per auth.users row; role column says the subtype)
--   Resident                -> profiles with role = 'RESIDENT' (no extra attributes in C1)
--   SkilledWorker           -> skilled_workers      (1:1 with profiles)
--   Administrator           -> administrators       (1:1 with profiles; provisions 0..* administrators)
--   VerificationDocument    -> verification_documents (exactly 2 per worker: ID + barangay clearance)
--   PortfolioPhoto          -> portfolio_photos     (0..3 per worker, enforced by trigger)
--   Booking                 -> bookings
--   Rating                  -> ratings              (0..1 per booking)
--   Report                  -> reports
--   AuditLog                -> audit_logs           (append-only)

CREATE SCHEMA IF NOT EXISTS private;

-- ---------- Enumerations (C1 <<enumeration>>) ----------
CREATE TYPE public.user_role           AS ENUM ('RESIDENT', 'SKILLED_WORKER', 'ADMINISTRATOR');
CREATE TYPE public.account_status      AS ENUM ('ACTIVE', 'DEACTIVATED', 'SUSPENDED');
CREATE TYPE public.verification_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE public.trade_category      AS ENUM ('PLUMBING_WATERWORKS', 'ELECTRICAL_APPLIANCE_REPAIR',
                                                'CARPENTRY_MASONRY', 'HOUSEHOLD_UTILITY_HELP',
                                                'MOTORCYCLE_BIKE_REPAIR');
CREATE TYPE public.booking_status      AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'COMPLETED');
CREATE TYPE public.report_status       AS ENUM ('OPEN', 'DISMISSED', 'RESOLVED');
CREATE TYPE public.report_target       AS ENUM ('PROFILE', 'REVIEW', 'BOOKING');
CREATE TYPE public.document_type       AS ENUM ('GOVERNMENT_ID', 'BARANGAY_CLEARANCE');

-- ---------- UserAccount ----------
CREATE TABLE public.profiles (
  user_id        uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name      varchar(120) NOT NULL CHECK (length(trim(full_name)) >= 2),
  email          varchar(254) NOT NULL UNIQUE,
  contact_number varchar(13)  NOT NULL CHECK (contact_number ~ '^(09|\+639)[0-9]{9}$'),
  purok_zone     varchar(60)  NOT NULL,
  role           public.user_role      NOT NULL DEFAULT 'RESIDENT',
  account_status public.account_status NOT NULL DEFAULT 'ACTIVE',
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

-- ---------- SkilledWorker ----------
CREATE TABLE public.skilled_workers (
  worker_id            uuid PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  trade_category       public.trade_category,                 -- NULL until the worker fills in the profile (A3)
  sub_services         text[]       NOT NULL DEFAULT '{}',
  service_rates        varchar(500) NOT NULL DEFAULT '',
  bio                  varchar(1000) NOT NULL DEFAULT '',
  verification_status  public.verification_status NOT NULL DEFAULT 'PENDING',
  verification_remarks varchar(500),
  reviewed_by          uuid REFERENCES public.profiles (user_id),
  reviewed_at          timestamptz,
  submitted_at         timestamptz,                           -- set when both documents are uploaded
  reliability_score    numeric(3,2) NOT NULL DEFAULT 0 CHECK (reliability_score BETWEEN 0 AND 5),
  completed_jobs       integer      NOT NULL DEFAULT 0 CHECK (completed_jobs >= 0)  -- derived (/completedJobs)
);
CREATE INDEX skilled_workers_directory_idx
  ON public.skilled_workers (trade_category, reliability_score DESC)
  WHERE verification_status = 'APPROVED';

-- ---------- Administrator ----------
CREATE TABLE public.administrators (
  admin_id       uuid PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  is_head_admin  boolean NOT NULL DEFAULT false,
  provisioned_by uuid REFERENCES public.administrators (admin_id)   -- "provisions" 0..1 -> 0..*
);

-- ---------- VerificationDocument (2 per worker) ----------
CREATE TABLE public.verification_documents (
  document_id   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id     uuid NOT NULL REFERENCES public.skilled_workers (worker_id) ON DELETE CASCADE,
  document_type public.document_type NOT NULL,
  file_path     text NOT NULL,                                  -- object path in the private bucket
  consent_at    timestamptz NOT NULL,                           -- A3: data privacy consent
  uploaded_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (worker_id, document_type)
);

-- ---------- PortfolioPhoto (0..3 per worker) ----------
CREATE TABLE public.portfolio_photos (
  photo_id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id   uuid NOT NULL REFERENCES public.skilled_workers (worker_id) ON DELETE CASCADE,
  file_path   text NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- Booking ----------
CREATE TABLE public.bookings (
  booking_id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_id         uuid NOT NULL REFERENCES public.profiles (user_id),
  worker_id           uuid NOT NULL REFERENCES public.skilled_workers (worker_id),
  service_description varchar(1000) NOT NULL CHECK (length(trim(service_description)) >= 5),
  preferred_schedule  timestamptz NOT NULL,
  status              public.booking_status NOT NULL DEFAULT 'PENDING',
  worker_marked_done  boolean NOT NULL DEFAULT false,
  worker_marked_done_at timestamptz,  -- set by the trigger; drives the A5 confirmation reminder
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (resident_id <> worker_id)
);
CREATE INDEX bookings_resident_idx ON public.bookings (resident_id, created_at DESC);
CREATE INDEX bookings_worker_idx   ON public.bookings (worker_id, created_at DESC);

-- ---------- Rating (0..1 per booking) ----------
CREATE TABLE public.ratings (
  rating_id  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL UNIQUE REFERENCES public.bookings (booking_id) ON DELETE CASCADE,
  worker_id  uuid NOT NULL REFERENCES public.skilled_workers (worker_id),  -- copied from the booking by trigger,
                                                                          -- so reviews are public without exposing bookings
  stars      smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
  comment    varchar(500) NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ratings_worker_idx ON public.ratings (worker_id, created_at DESC);

-- ---------- Report ----------
CREATE TABLE public.reports (
  report_id   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles (user_id),
  target_type public.report_target NOT NULL,
  target_id   uuid NOT NULL,        -- skilled_workers.worker_id (PROFILE), ratings.rating_id (REVIEW) or bookings.booking_id (BOOKING)
  reason      varchar(500) NOT NULL CHECK (length(trim(reason)) >= 5),
  status      public.report_status NOT NULL DEFAULT 'OPEN',
  resolved_by uuid REFERENCES public.administrators (admin_id),
  resolution  varchar(500),
  created_at  timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
CREATE INDEX reports_open_idx ON public.reports (created_at) WHERE status = 'OPEN';

-- ---------- AuditLog (append-only) ----------
CREATE TABLE public.audit_logs (
  log_id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id     uuid REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  action       varchar(80) NOT NULL,      -- e.g. BOOKING_CANCELLED, WORKER_APPROVED, ACCOUNT_SUSPENDED
  target_table varchar(40) NOT NULL,
  target_id    uuid,
  details      jsonb NOT NULL DEFAULT '{}'::jsonb,
  performed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_time_idx ON public.audit_logs (performed_at DESC);

-- ---------- Directory view (S4: Search Worker Directory) ----------
-- Only Barangay-Verified (APPROVED) workers with ACTIVE accounts are listed, ranked by reliability score.
-- security_invoker = true: the caller's RLS applies to the underlying tables.
CREATE VIEW public.worker_directory WITH (security_invoker = true) AS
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
  lower(array_to_string(w.sub_services, ' ')) AS services_text   -- for "contains" search on sub-services
FROM public.skilled_workers w
JOIN public.profiles p ON p.user_id = w.worker_id
WHERE w.verification_status = 'APPROVED'
  AND p.account_status = 'ACTIVE'
  AND p.role = 'SKILLED_WORKER';
