# RaketCheck: System Documentation

## 1. Overview

RaketCheck is a community-verified skilled workers directory and booking system for barangay livelihood
formalization. It turns informal "raket" work into a record the barangay can vouch for: a worker is listed only
after the Livelihood Desk checks a government ID and a barangay clearance, and every rating comes from a booking
the resident confirmed as completed.

## 2. Actors (Use Case Diagram UC1)

| Actor | Role value | Home |
| --- | --- | --- |
| Resident | `RESIDENT` | `/resident` |
| Skilled Worker | `SKILLED_WORKER` | `/worker` |
| Barangay Administrator (Livelihood Desk) | `ADMINISTRATOR` (head administrator: `administrators.is_head_admin`) | `/admin` |

## 3. Use cases to screens

| Package (UC1) | Use case | Where |
| --- | --- | --- |
| Account Access | Register Account | `app/(auth)/register` |
| | Log In, Log Out | `app/(auth)/login` (`login`, `logout` actions) |
| | Reset Password | `app/(auth)/reset-password`, `app/(auth)/update-password`, `app/auth/confirm` |
| Directory and Search | Search Worker Directory | `app/(modules)/resident/directory` |
| | View Worker Profile | `app/(modules)/resident/directory/[workerId]` |
| Booking and Feedback (resident) | Send Booking Request (includes View Worker Profile) | worker profile page, `sendBookingRequest` |
| | Confirm Job Completion, extended by Rate and Comment on Worker | `resident/bookings`, `updateBooking`, `rateWorker` |
| Resident Portal | Track My Bookings, Cancel Booking | `app/(modules)/resident/bookings` |
| | Report Profile or Review | `components/resident/ReportForm.tsx`, `fileReport` |
| Worker Portal | Upload ID and Barangay Clearance, View Verification Status | `app/(modules)/worker/verification` |
| | Manage Profile and Portfolio | `app/(modules)/worker/profile` |
| | View Ratings and Score | `app/(modules)/worker/ratings` |
| Booking and Feedback (worker) | View Incoming Booking Requests, Accept or Decline Booking, Mark Job as Done | `app/(modules)/worker/bookings` |
| Verification (Livelihood Desk) | Review Worker Verification Queue, Approve or Reject Registration | `app/(modules)/admin/verification` |
| Admin | Review Reports, extended by Suspend Account [violation confirmed] | `app/(modules)/admin/reports` |
| | Manage User Accounts, extended by Provision Administrator Account [head Administrator]; Assign User Roles | `app/(modules)/admin/users` |
| | View Analytics Dashboard | `app/(modules)/admin` |
| | View Audit Log | `app/(modules)/admin/audit-log` |

## 4. Class Diagram C1 to code

| Class | Table | TypeScript |
| --- | --- | --- |
| UserAccount (abstract) | `profiles` | `CurrentProfile` in `lib/auth/session.ts` |
| Resident | `profiles` with role `RESIDENT` | resident actions in `lib/data/bookings-actions.ts`, `reports-actions.ts` |
| SkilledWorker | `skilled_workers` | `MyWorker` in `lib/data/worker.ts`, `lib/data/worker-actions.ts` |
| Administrator | `administrators` | `lib/data/admin.ts`, `lib/data/admin-actions.ts` |
| VerificationDocument | `verification_documents` + private bucket `verification-docs` | `getSignedUrl()` = `createSignedUrls` in `getVerificationQueue` |
| PortfolioPhoto | `portfolio_photos` + public bucket `portfolio` | `addPortfolioPhoto`, `removePortfolioPhoto` |
| Booking | `bookings` | `lib/domain/booking.ts` (accept, decline, cancel, markDone, confirmCompletion) |
| Rating | `ratings` | `lib/domain/rating.ts`, `rateWorker` |
| Report | `reports` | `fileReport`, `resolveReport` |
| AuditLog | `audit_logs` | `getAuditLog` |
| Enumerations | Postgres enum types | `lib/domain/enums.ts` |

## 5. Rules from the sequence and activity diagrams

Each rule is enforced twice: in `lib/domain` (clear message before the round trip, unit-tested) and in the
database (`docs/database/triggers.sql` and `rls.sql`, the real gatekeeper).

| Diagram | Rule |
| --- | --- |
| A1 | Self-registration only as Resident or Skilled Worker; a database trigger creates the profile in the same step as the Auth user; email confirmation before login |
| S1, A2 | Suspended or deactivated accounts cannot sign in, and the proxy re-checks the account on every request; each role only reaches its own module; sign-in attempts are limited by Supabase Auth's built-in rate limit (no extra account lockout) |
| S2, A3 | Trade category first; data privacy notice and consent; JPG, PNG or PDF up to 5 MB; files in a private bucket; status `PENDING` once both documents are in |
| S3, A3 | Only administrators approve or reject; rejection needs remarks; reviewer, date and time are recorded; approved workers are listed as Barangay-Verified; the documents open through signed links that expire after 10 minutes |
| S4 | The directory lists only approved, active workers, ranked by reliability score, then completed jobs |
| S5, A4 | New bookings start `PENDING`; only the worker accepts or declines |
| A6 | The resident cancels only while `PENDING` or `ACCEPTED`, and not once the worker has marked the job as done (then only confirming is possible) |
| S6, A5 | The worker marks done; the resident confirms (status `COMPLETED`, completed-job count +1); one rating of 1 to 5 stars by the booking owner; reliability score recomputed |
| S7, A7 | Reports start `OPEN`; the administrator dismisses or confirms the violation, which suspends the related account (the owner of a reported profile, or the author of a reported review, never the worker a review is about); the report is then closed |
| S8, A9 | Only administrators change roles and account status, never their own; only the head administrator grants the administrator role or provisions administrator accounts |
| S9, A10 | Analytics through `dashboard_stats()`; the audit log is append-only and readable by administrators only, and its page shows the latest 200 entries |

**Reliability score.** A Bayesian average: the worker's stars plus 3 neutral ratings of 3 stars, so a single
5-star review gives 3.50, and many good reviews outrank it. Same formula in `lib/domain/rating.ts` and
`private.recompute_reliability()`. A worker with no ratings yet shows 0, so rated workers rank first.

## 6. Onboarding

See the root `README.md` for installation, commands, folder structure and the Git workflow.
`docs/database/README.md` lists the SQL files, their order and how to test them on a local PostgreSQL.

## 7. Known limitations

Recorded so the team and the adviser know them; each is planned for the next sprint.

| Area | Limitation | Plan |
| --- | --- | --- |
| Data privacy (RA 10173) | The `profiles_select` policy (`rls.sql`) lets any signed-in user read the whole row of every approved, active worker, including `email` and `contact_number`, and lets a worker read the same of residents who booked them. The screens never show these fields to other users, but a direct call to the Supabase API returns them. Checked on January 2, 2027: an unrelated resident could read both approved workers' email and contact number. Other residents and administrators are not exposed. | Restrict `profiles_select` to self and administrators, and give the directory and bookings a `public_profile` view with only `user_id`, `full_name` and `purok_zone` (new migration, with refusal checks in `rules_test.sql`). |
| Report resolution (S7) | Suspending the account and closing the report are two separate writes (`lib/data/admin-actions.ts`). If the second fails, the account is suspended but the report stays `OPEN`; the administrator can resolve it again. | One database function that does both in a single transaction. |
| Confirmation reminder (A5) | The 3-business-day reminder skips Saturdays and Sundays but counts Philippine public holidays as business days. | A holiday list, updated each year after the proclamation. |
