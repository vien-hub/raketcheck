# RaketCheck Status

As of January 2, 2027 · Cruzante, Aaron; Espedillon, Arvien (3CS-A)

## Summary

Every screen and backend rule from the UML diagrams (revision 4) is built and tested. The remaining work is
review and merging, running the database migrations on live Supabase, setting up the live email sender, and
the user acceptance test (`docs/UAT.md`).

| Item | Status |
| --- | --- |
| Current phase | End of Sprint 0. Sprint 1 starts January 4, 2027 |
| Deployment | Vercel: https://raketcheck.vercel.app (connected to live Supabase, not in preview mode) |
| CI (GitHub Actions) | Running on every PR into `dev` and `main`: lint, build, type check, unit tests (T-02, PR #16) |
| Unit tests | 54 on `main` plus the open PRs; 61 with #23 |
| UML diagrams | Revision 4 in `docs/diagrams/` (PR #17) |
| Task board (GitHub Projects) | Not created yet; to be created at Sprint 1 Planning |

## Merged

| PR | Into | Work |
| --- | --- | --- |
| #14 | dev | `dev` brought up to date with `main` |
| #15 | dev | `.gitattributes`: LF line endings, so the `setup.sql` test passes on Windows |
| #16 | dev | CI workflow (T-02) |
| #17 | dev | UML revision 4 and matching notes in `documentation.md` |
| #18 | dev | A booking's date must be in the future (S5, A4), in the app and the database (migration 002) |
| #19 | dev | `npm run db:setup-file` works on Windows |
| #20 | dev | A reported review suspends the review's author, not the reviewed worker (S7, A7; migration 003) |
| #21 | dev | No cancelling after the worker marks the job as done (A5, A6; migration 004) |
| #22 | dev | The enums in the code are tested against `schema.sql` (C1) |
| #24 | dev | Placeholder logo replaced |
| #25 | main | Release of the above |
| #27 | main | UI redesign: flat colours, new app shell, role cards |

## Open pull requests (for Arvien's review)

Merge #28 first; the others can then go in any order.

| PR | Work | Notes |
| --- | --- | --- |
| #28 | Sync `dev` with `main` (brings #27 into `dev`) | No conflicts |
| #23 | A5 follow-up: after 3 business days the resident is reminded to confirm a job marked done, and can report an unfinished job | Reminder only; nothing changes a booking by itself. Needs migration 005 on live **before** it reaches `main` |
| #29 | Official logo (briefcase shield with a handshake) and the brand green taken from it | The name stays as text: "RaketCheck" |
| #30 | Known limitations, the rules test result, the live email checklist (T8, T9, T10) | Documentation only |
| #31 | Booking times read as Philippine time; tables that scroll sideways are reachable by keyboard (T11, T12) | Fixes an 8-hour shift on Vercel (UTC) |
| this PR | This status report and the UAT script (T14, T15) | Documentation only |

## Checks done on January 2, 2027

| Check | Result |
| --- | --- |
| `rules_test.sql` (all triggers and RLS, up to migration 005) | Run on PostgreSQL 17 (PGlite): no errors, 11 of 11 refusal checks `ok`, 0 `FAIL`, all result rows as expected |
| Walkthrough of every screen for all roles (T11) | 18 screens: every diagram rule present (S2 to S9, A4 to A6); found and fixed the booking time-zone bug (#31) |
| Accessibility and phone width (T12, T-05) | 18 screens × desktop, 360 px light and 360 px dark: 0 axe violations (WCAG 2.1 AA), no sideways overflow, visible focus on every stop, menus close with Escape |
| Lint, type check, build, unit tests | Pass on every open PR, locally and in CI |

## Needs a person (cannot be done from the code)

1. **Run the migrations on live Supabase.** SQL Editor: `002`, `003`, `004` now, if not already applied; `005`
   before #23 reaches `main`. Each file in `docs/database/migrations/` says at the top what it changes.
2. **Set up the email sender.** Supabase's built-in sender sends 2 emails per hour, only to team members.
   Steps in `README.md`, "Before real users sign up".
3. **User acceptance test** with Livelihood Desk staff and sample residents (T-04), using `docs/UAT.md`.
4. **Release.** After UAT, open a `dev` → `main` pull request. The project manager merges it, and Vercel deploys.

## Known limitations

Listed with their plan in `docs/documentation.md`, section 7:
- Other signed-in users can read an approved worker's email and contact number through the API (RA 10173).
- Suspending an account and closing its report are two separate writes (S7).
- The 3-business-day reminder counts public holidays as business days (A5).

Also open: automated end-to-end tests (T-03, Sprint 5). The January 2 walkthrough was a scripted, one-time check
and is not saved in the repository.

## For the next UML revision

The code now differs from revision 4 in these places; the diagrams should be updated:
- **S7, A7:** a reported review is about its author, not the reviewed worker.
- **A6:** no cancelling once the worker has marked the job as done.
- **A5, UC1, C1:** the 3-business-day reminder, the BOOKING report target and `bookings.worker_marked_done_at`.
