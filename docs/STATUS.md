# RaketCheck Status

As of December 14, 2026 · Cruzante, Aaron; Espedillon, Arvien (3CS-A)

## Summary

Sprint 0 (December 1 to 11) is done. Its work is merged into `main` through PR #7 (December 11). The site is deployed on Vercel and connected to a live Supabase project. The holiday break runs December 19, 2026 to January 3, 2027. Sprint 1 starts January 4, 2027. The full plan is in [SPRINT_PLAN.md](SPRINT_PLAN.md).

| Item | Status |
| --- | --- |
| Current phase | Between Sprint 0 (done) and Sprint 1 (starts January 4, 2027) |
| Deployment | Vercel: https://raketcheck.vercel.app/login |
| Backend | Live Supabase project, connected to Vercel |
| Task board (GitHub Projects) | Not created yet; to be created at Sprint 1 Planning |
| CI (GitHub Actions) | Not set up; this is task T-02 in Sprint 1 |

## Done in Sprint 0

| Date | Commit or PR | Work |
| --- | --- | --- |
| Dec 9 | `7f086ba` | Scaffolded the app from the UML diagrams. Every module (Resident, Skilled Worker, Administrator) has a first version of its screens. |
| Dec 9 | `b52e37d` | Preview mode: without Supabase, the site runs on sample data. |
| Dec 9 | `70233ea`, PR #4 | Scrum sprint plan (`docs/SPRINT_PLAN.md`). |
| Dec 10 | `0eb0b23`, PR #5 | Backend works on a real Supabase project: uploads go straight to Storage, the email links work, `setup.sql` sets up the database in one paste, migration `001` updates existing databases, and `/api/health` shows which setup steps are done. |
| Dec 11 | `6384cd3`, PR #6 | Front-end redesign: Tailwind, shadcn/ui, Lucide icons and the Inter font; a new landing page, sidebar and phone menu. |
| Dec 11 | PR #7 | `dev` merged into `main`. |

## Sprint 1 backlog: what is already partly done

Several Sprint 1 items are partly finished from Sprint 0:

| ID | Story | State |
| --- | --- | --- |
| T-01 | Live Supabase with the schema, RLS, triggers and storage | Partly done: the project is live and connected to Vercel, but `rules_test.sql` has not been run against it yet. |
| T-02 | Lint, type check and unit tests on every PR | Not started; no `.github/workflows` exists |
| US-01 to US-03 | Register, log in by role, reset password | Screens and actions exist; still to test against live Supabase and the diagrams |

## Code health (checked December 14, 2026 on a Windows checkout)

| Check | Result | Note |
| --- | --- | --- |
| `npm run lint` | Pass | |
| `npm test` | 31 of 32 pass | `setup-sql.test.ts` fails on Windows only. `core.autocrlf=true` checks out the SQL files with CRLF line endings, while `build-setup-sql.mjs` joins the parts with LF. The committed files are correct, and the test should pass on Linux CI. |
| `npx tsc --noEmit` | 5 errors | `PageProps` and `LayoutProps` are not found. Next.js generates these global types during `next dev` or `next build`, so run one of those first. This is not a code defect. |

## Open items

- Revise the UC1 use case diagram so that every actor is outside the system boundary (see "Outside the repo").
- Run `rules_test.sql` against the live Supabase project (T-01).
- Pin LF line endings for `docs/database/*.sql` in a `.gitattributes`, so the setup test passes on Windows.
- Delete the merged remote branches `feature/backend-setup`, `feature/frontend-redesign` and `feature/sprint-plan`.
- Create the GitHub Projects board, with one issue per story, at Sprint 1 Planning.
- `public/logo.svg` is still the placeholder logo.

## Outside the repo

- **UML revision requested.** The UC1 use case diagram is incorrect: one actor is drawn below the system boundary. Actors belong outside the boundary, so the diagram in `docs/diagrams/RaketCheck_UML_Diagrams.pdf` needs to be redrawn and the PDF replaced.
