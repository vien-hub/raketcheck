# Database SQL (Supabase / PostgreSQL)

SQL scripts that recreate the RaketCheck database, its business rules and its Row Level Security (RLS).
Every table and enum comes from **Class Diagram C1 - RaketCheck Domain Model**; every trigger names the
sequence or activity diagram it implements.

Run the files in this order in the Supabase SQL Editor:

| # | File | Contents |
| - | ---- | -------- |
| 1 | `schema.sql` | 8 enum types, 9 tables (3NF) and the `worker_directory` view (`security_invoker = true`) |
| 2 | `triggers.sql` | RLS helpers in schema `private`; profile creation on sign-up (A1); role and status guard (S7, S8); verification review (S3, A3); booking life cycle (S5, S6, A4 to A6); rating rule and reliability score (A5); report flow (S7, A7); `dashboard_stats()` (S9); append-only audit log |
| 3 | `rls.sql` | `ENABLE ROW LEVEL SECURITY` on all 9 tables, the policies, and column-level grants for `authenticated` (anon gets nothing) |
| 4 | `storage.sql` | Buckets `verification-docs` (private, signed URLs) and `portfolio` (public read), with their policies |
| 5 | `seed.sql` | Promotes the first account to head administrator (fictional email; edit before running) |

## Tables

| Table | Class (C1) | Notes |
| ----- | ---------- | ----- |
| `profiles` | UserAccount, Resident | One row per `auth.users` row; `role` says the subtype |
| `skilled_workers` | SkilledWorker | `reliability_score` and `completed_jobs` are computed by triggers |
| `administrators` | Administrator | `is_head_admin`; `provisioned_by` = the "provisions" association |
| `verification_documents` | VerificationDocument | Exactly one `GOVERNMENT_ID` and one `BARANGAY_CLEARANCE` per worker |
| `portfolio_photos` | PortfolioPhoto | 0..3 per worker (trigger `portfolio_photos_limit`) |
| `bookings` | Booking | Status flow enforced by `bookings_flow` (same rules as `lib/domain/booking.ts`) |
| `ratings` | Rating | 0..1 per booking; only the resident of a completed booking |
| `reports` | Report | Target is a worker profile or a review |
| `audit_logs` | AuditLog | Append-only; written only by `SECURITY DEFINER` triggers |

## Error messages

Triggers raise SQLSTATE `P0001` with a short prefix (`bad status change:`, `not allowed:`, `booking locked:`,
`portfolio full:`, `remarks required:` ...). `lib/data/db-errors.ts` turns these into the messages users see.

## Testing locally

`local_supabase_stub.sql` creates minimal `auth` and `storage` schemas so the scripts run on a plain PostgreSQL
(15 or newer). `rules_test.sql` then walks the whole flow as each role and prints `ok ...` for every refusal it
expects:

```bash
createdb raketcheck_test
cd docs/database
for f in local_supabase_stub.sql schema.sql triggers.sql rls.sql storage.sql; do
  psql -d raketcheck_test -v ON_ERROR_STOP=1 -q -f "$f"
done
psql -d raketcheck_test -f rules_test.sql   # look for FAIL in the NOTICE lines
```
