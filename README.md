# RaketCheck: Community-Verified Skilled Workers Directory and Booking System

A barangay livelihood formalization project (3CS-A). Residents find Barangay-Verified skilled workers (plumbers,
electricians, carpenters, household help, motorcycle mechanics), send booking requests, and rate completed jobs.
Skilled workers upload a government ID and barangay clearance for the Livelihood Desk to verify, then manage their
profile, portfolio and incoming bookings. Barangay Administrators review registrations, handle reports, manage
accounts and roles, and watch the analytics dashboard and audit log.

**Stack:** Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS 4, Supabase (PostgreSQL, Auth, Storage, Row Level Security) with `@supabase/ssr`, deployed on Vercel.

> This Next.js version has breaking changes (for example `proxy.ts` replaces `middleware.ts`, and `cookies()` is async). Read `AGENTS.md` and `node_modules/next/dist/docs/` before writing code.

## Getting started

```bash
git clone https://github.com/vien-hub/raketcheck.git
cd raketcheck
npm install
```

Create `.env.local` in the project root (it is git-ignored; never commit it):

```
NEXT_PUBLIC_SUPABASE_URL=<your Supabase project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your Supabase anon key>
```

Server-only variables (no `NEXT_PUBLIC_` prefix): `SUPABASE_ADMIN_KEY` (the service role key, used only to
provision administrator accounts) and `SITE_URL` (used in email links when the request has no origin).

Set up the database once: run the files in `docs/database` in the order given in its README, in the Supabase
SQL Editor. In Supabase Auth, set the email templates' confirm and reset links to
`{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` and `...&type=recovery`.

```bash
npm run dev     # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (run before opening a pull request) |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npx tsc --noEmit` | Type check |

## Deploying to Vercel

1. On [vercel.com/new](https://vercel.com/new), import this repository and press **Deploy** (no settings needed).
2. Without the Supabase variables the site runs in **preview mode**: the login page offers "Explore as Resident /
   Skilled Worker / Barangay Administrator" with fictional sample data (`lib/demo`), and nothing is saved.
3. To go live, add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_ADMIN_KEY` under
   Project Settings > Environment Variables, set up the database (above), and redeploy. Preview mode turns off.

## Project structure

| Path | Contents |
| --- | --- |
| `app/(auth)/login`, `register`, `reset-password`, `update-password` | Log In, Register Account, Reset Password (UC1 Account Access) |
| `app/auth/confirm` | Landing route for the confirmation and password-reset emails |
| `app/(modules)/resident` | Dashboard, Find a Worker (directory and worker profile), My Bookings |
| `app/(modules)/worker` | Dashboard, Verification, Profile and Portfolio, Booking Requests, Ratings and Score |
| `app/(modules)/admin` | Analytics, Verification Queue, Reports, Users, Audit Log |
| `components/ui` | Shared components: Button, Input, Select, Card, Table, Badge, ActionForm |
| `components/layout` | Dashboard shell with the role-based sidebar |
| `components/bookings`, `components/resident`, `components/worker`, `components/admin` | Module components |
| `lib/domain` | Pure rules from the UML diagrams: enums (Class Diagram C1), booking life cycle, rating and reliability score, upload checks, registration validation |
| `lib/data` | Database reads and Server Actions per module |
| `lib/auth`, `lib/supabase` | Roles, session helpers, password rules, Supabase clients |
| `lib/demo` | Preview mode: sample data used when Supabase is not configured |
| `lib/nav.ts` | Sidebar links per role |
| `proxy.ts` | Session refresh and role-based route protection |
| `types/database.types.ts` | Database types for supabase-js |
| `docs/database` | `schema.sql`, `triggers.sql`, `rls.sql`, `storage.sql`, `seed.sql`, a local rules test, and the order to run them (9 tables) |
| `docs/diagrams` | The UML diagrams (use case, sequence, activity, class) this code was built from |
| `docs/documentation.md` | Scope, actors, how each diagram maps to the code, onboarding |
| `tests/unit` | Unit tests for `lib/domain` and the pure helpers in `lib/data` |

Colors come from the design tokens in `app/globals.css`; use classes such as `bg-card`, `text-muted` and
`bg-success-soft` instead of hard-coded colors.

## Git workflow

1. Never code on `main` or `dev`.
2. Branch from `dev` as `feature/<task>` (or `chore/<task>`, `docs/<task>`), commit, push.
3. Open a pull request with base **`dev`** and ask a teammate to review it. Check the base branch before you merge.
4. Only the Project Manager merges `dev` into `main` at the end of a sprint. Vercel deploys every change to `main`.

## Accounts

Residents and skilled workers register themselves. Administrators cannot: create the first one with
`docs/database/seed.sql` (head administrator), then provision the rest from **Admin > Users**. Test data must be
fictional; use addresses under `@raketcheck.test`.

## Team

Cruzante, Aaron and Espedillon, Arvien (3CS-A).
