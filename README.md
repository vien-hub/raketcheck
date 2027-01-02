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

Set up the database once: see **Connect the backend** below.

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
| `npm run db:setup-file` | Rebuild `docs/database/setup.sql` after editing a database script |

## Deploying to Vercel

1. On [vercel.com/new](https://vercel.com/new), import this repository and press **Deploy** (no settings needed).
2. Without the Supabase variables the site runs in **preview mode**: the login page offers "Explore as Resident /
   Skilled Worker / Barangay Administrator" with fictional sample data (`lib/demo`), and nothing is saved.
3. To make it save for real, follow **Connect the backend** below. Preview mode turns off by itself.

## Connect the backend (Supabase), step by step

The backend is the Supabase database plus the Server Actions in `lib/data/*-actions.ts`. It is all written; it
only needs a Supabase project to run on. About 10 minutes:

1. **Make a Supabase project.** On [supabase.com](https://supabase.com) > New project. Pick any name and a
   database password (keep it), region Southeast Asia (Singapore).
2. **Create the tables.** Supabase > **SQL Editor** > New query. Paste all of `docs/database/setup.sql`, press
   **Run**. It should say "Success. No rows returned".
3. **Copy the keys.** Supabase > **Project Settings > API Keys** (or **Connect**). You need the Project URL, the
   `anon` / publishable key, and the `service_role` / secret key.
4. **Give them to Vercel.** Vercel > your project > **Settings > Environment Variables**, add:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL, like `https://abcd1234.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon / publishable key |
   | `SUPABASE_ADMIN_KEY` | the service_role / secret key (never share it, never put it in code) |
   | `SITE_URL` | your Vercel address, like `https://raketcheck.vercel.app` |

   Then **Deployments > ... > Redeploy**. For your own computer, put the same lines in `.env.local`.
5. **Tell Supabase your site address.** Supabase > **Authentication > URL Configuration**: Site URL = your Vercel
   address; under Redirect URLs add `https://<your-site>/**` and `http://localhost:3000/**`.
6. **While testing, skip email confirmation** (Supabase's free email sender allows only a few emails per hour):
   **Authentication > Sign In / Providers > Email**, turn off **Confirm email**. Turn it back on before real use.
7. **Check it.** Open `https://<your-site>/api/health`. You want `"ready": true`. If a check says `missing`, the
   step above it was skipped.
8. **Make the first administrator.** Register on the site as a Resident with your admin email. In the SQL Editor,
   open `docs/database/seed.sql`, replace `head.admin@raketcheck.test` with that email (2 places), run it, then log
   in again. You are now the head administrator and can add more administrators from **Admin > Users**.

Then try the full flow with three accounts: a worker fills in Profile, uploads ID and clearance; the admin
approves in Verification; a resident finds the worker, books; the worker accepts and marks done; the resident
confirms and rates; the resident reports; the admin resolves the report.

Already set up the database before December 10, 2026? Run `docs/database/migrations/001_backend_fixes.sql` once.
Set it up before January 2027? Run the newer migrations once each, in number order (`002` to `005`, or as many as
exist in `docs/database/migrations/`). Each file says at the top what it changes.

### Before real users sign up (US-01 to US-03)

1. **Turn Confirm email back on** (step 6). Registration requires a confirmed email (US-01, A1).
2. **Set up your own email sender.** Supabase's built-in sender is for testing only: it sends 2 emails per hour
   and only to the email addresses of your Supabase team members, so residents would never get their confirmation
   email. Supabase > **Authentication > Emails > SMTP Settings**: add a provider (for example Brevo or Resend, or
   a Gmail account with an app password) and set the sender name to RaketCheck. The limit then becomes 30 emails
   per hour.
3. **Test with real inboxes**, on the live site:
   - register a Resident and a Skilled Worker, open the confirmation emails, and check that each link ends on the
     sign-in page with "Email confirmed";
   - sign in with each and check that it lands on its own home page (`/resident`, `/worker`);
   - use **Forgot password**, open the email and set a new password;
   - as the administrator, suspend a test account, then check that it can no longer sign in (S1, A2).

## Front end and design

- **Tailwind CSS 4** with **shadcn/ui**-style components in `components/ui` (tokens in `app/globals.css`, config in `components.json`, so `npx shadcn add <component>` drops in matching pieces).
- **Lucide** icons (`lucide-react`) and the **Inter** font (`next/font/google`).
- Light and dark themes: the moon/sun button switches them.
- Flat colors only (no gradients). Lime (`brand`) marks the main button and the active item; status colors come with a soft background and a border. The rules are at the top of `app/globals.css`.

### Logo

The logo is inline SVG in `components/brand/Logo.tsx`, so it follows the light and dark themes. Every screen uses `<Logo />` or `<Brand />`; size it with a text class. `app/icon.svg` (browser tab) and `app/apple-icon.png` (phone home screen) use the same shapes, so change them together.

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
| `app/api/health` | Setup check: which backend setup steps are done |
| `types/database.types.ts` | Database types for supabase-js |
| `docs/database` | `setup.sql` (one-paste setup, generated from `schema.sql`, `triggers.sql`, `rls.sql`, `storage.sql`), `seed.sql`, `migrations/`, a local rules test (9 tables) |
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
