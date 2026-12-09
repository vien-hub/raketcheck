# RaketCheck Sprint Plan

December 9, 2026 · Cruzante, Aaron; Espedillon, Arvien (3CS-A)

## Overview

RaketCheck will reach a tested release candidate in five 2-week sprints, from January 4 to March 12, 2027, delivering 108 story points at about 22 points per sprint. RaketCheck is a community-verified skilled-worker directory and booking system for barangay livelihood formalization, with three roles: Resident, Skilled Worker and Barangay Administrator (Livelihood Desk).

The plan is traced to the UML set ([RaketCheck_UML_Diagrams.pdf](diagrams/RaketCheck_UML_Diagrams.pdf)): use case diagram UC1, sequence diagrams S1 to S9, activity diagrams A1 to A10 and class diagram C1. Sprint 0 is already done: the repository is scaffolded in Next.js 16, Supabase and Tailwind, runs in preview mode on sample data, and is deployed on Vercel. Because a first version of most screens exists, each story's work is to finish it against the live Supabase database, test it against its diagram and polish it.

| Item | Value |
| --- | --- |
| Team | Aaron Cruzante, Arvien Espedillon (3CS-A) |
| Product Owner | Aaron Cruzante |
| Scrum Master | Arvien Espedillon |
| Development Team | Both members |
| Stakeholders | Course instructor; barangay Livelihood Desk (UAT) |
| Sprint length | 2 weeks (10 school days), Monday to Friday of week 2 |
| Capacity | About 10 hours per member per week, 40 hours per sprint |
| Planned velocity | 20 to 25 story points per sprint |
| Estimation | Fibonacci story points (1, 2, 3, 5, 8) by Planning Poker |
| Branching | Feature branches from `dev`, pull request with one review into `dev`, `dev` into `main` at each Sprint Review |

The calendar assumes no sprint work over the December holiday break (December 19, 2026 to January 3, 2027).

## Product backlog

The backlog holds 21 user stories from UC1 and 5 technical stories, 108 points in all, ordered by priority within each sprint. High means the release fails without it; Medium means the core flow works without it; Low means it supports administration only.

| ID | User story | UML trace | Points | Priority | Sprint |
| --- | --- | --- | --- | --- | --- |
| T-01 | As the team, we want a live Supabase project with the C1 schema, RLS, triggers and storage buckets, so that every feature runs on real data | C1 | 8 | High | 1 |
| T-02 | As the team, we want lint, type check and unit tests to run on every pull request, so that `dev` stays green | n/a | 3 | High | 1 |
| US-01 | As a resident or skilled worker, I want to register an account and confirm my email, so that I can use RaketCheck | UC1, A1 | 5 | High | 1 |
| US-02 | As a user, I want to log in and land on my role's home, and be blocked if suspended, so that each role sees only its module | UC1, S1, A2 | 3 | High | 1 |
| US-03 | As a user, I want to reset a forgotten password by email, so that I can recover my account | UC1 | 2 | Medium | 1 |
| US-04 | As a skilled worker, I want to upload my government ID and barangay clearance with a privacy consent, so that I can be verified | S2, A3 | 5 | High | 2 |
| US-05 | As a skilled worker, I want to see my verification status and remarks, so that I know what to fix | UC1, A3 | 2 | High | 2 |
| US-06 | As an administrator, I want to review the verification queue and approve or reject with remarks, so that only legitimate workers are listed | S3, A3 | 5 | High | 2 |
| US-07 | As a resident, I want to search verified workers by trade and barangay, ranked by reliability score, so that I find a trusted worker | S4, A4 | 5 | High | 2 |
| US-08 | As a resident, I want to view a worker's profile, portfolio and ratings, so that I can decide whom to book | S4 | 3 | High | 2 |
| US-09 | As a resident, I want to send a booking request with date and job details, so that I can hire a worker | S5, A4 | 5 | High | 3 |
| US-10 | As a skilled worker, I want to see incoming requests and accept or decline them, so that I control my schedule | S5 | 3 | High | 3 |
| US-11 | As a resident, I want to track my bookings and cancel one while pending or accepted, so that I can change my plans | UC1, A6 | 3 | Medium | 3 |
| US-12 | As a worker and resident, we want the worker to mark a job done and the resident to confirm it, so that completed jobs are recorded | S6, A5 | 5 | High | 3 |
| US-13 | As a resident, I want to rate (1 to 5 stars) and comment on a completed job, so that the worker's reliability score reflects real work | S6, A5 | 5 | High | 3 |
| US-14 | As a skilled worker, I want to manage my profile, rates and portfolio photos, so that residents see my work | A8 | 5 | Medium | 4 |
| US-15 | As a skilled worker, I want to view my ratings and reliability score, so that I can track my reputation | UC1 | 2 | Medium | 4 |
| US-16 | As a resident, I want to report a profile or review, so that misconduct reaches the barangay | S7, A7 | 3 | Medium | 4 |
| US-17 | As an administrator, I want to review reports and suspend an account when a violation is confirmed, so that the directory stays safe | S7, A7 | 5 | Medium | 4 |
| US-18 | As an administrator, I want to manage user accounts and assign roles, so that access matches each person's job | S8, A9 | 5 | Medium | 4 |
| T-05 | As a user on a phone, I want every screen to be responsive and accessible, so that I can use RaketCheck on mobile data | n/a | 5 | Medium | 4 |
| US-19 | As the head administrator, I want to provision administrator accounts, so that new Livelihood Desk staff can work | S8, A9 | 3 | Low | 5 |
| US-20 | As an administrator, I want an analytics dashboard of workers, bookings and ratings, so that the barangay can report on livelihood | S9, A10 | 5 | Low | 5 |
| US-21 | As an administrator, I want to view an append-only audit log, so that every sensitive action is traceable | S9, A10 | 3 | Low | 5 |
| T-03 | As the team, we want end-to-end tests of the main flows (register, verify, book, rate), so that regressions are caught before release | S1 to S6 | 5 | High | 5 |
| T-04 | As the Product Owner, I want a user acceptance test with Livelihood Desk staff and sample residents, so that the release meets real needs | UC1 | 5 | High | 5 |

## Sprint schedule

Each sprint ends with a working increment merged from `dev` into `main` and deployed on Vercel for the Sprint Review.

| Sprint | Dates | Sprint goal | Stories | Points |
| --- | --- | --- | --- | --- |
| 0 (done) | Dec 1 to 11, 2026 | Project set up: UML diagrams, repository, scaffold, preview mode, Vercel deploy | Setup | not counted |
| 1 | Jan 4 to 15, 2027 | Real users can register, log in by role and reset a password on live Supabase | T-01, T-02, US-01, US-02, US-03 | 21 |
| 2 | Jan 18 to 29, 2027 | A worker gets Barangay-Verified and residents can find them in the directory | US-04, US-05, US-06, US-07, US-08 | 20 |
| 3 | Feb 1 to 12, 2027 | A resident completes a full booking, from request to rating | US-09, US-10, US-11, US-12, US-13 | 21 |
| 4 | Feb 15 to 26, 2027 | Workers manage their own profiles, and administrators can act on reports and accounts | US-14, US-15, US-16, US-17, US-18, T-05 | 25 |
| 5 | Mar 1 to 12, 2027 | Release candidate: admin insight, end-to-end tests and UAT sign-off | US-19, US-20, US-21, T-03, T-04 | 21 |

Sprint 4 is the heaviest at 25 points; if it runs over, T-05 moves to Sprint 5 and US-19 drops to the next release.

## Task breakdown and assignments

Work is split by layer so the two members rarely edit the same files: Arvien leads database, server actions and deployment (`docs/database`, `lib/data`, `lib/domain`), and Aaron leads screens, forms and testing (`app`, `components`, `tests`). Each member plans about 20 hours per sprint; hours are estimates set at Sprint Planning.

### Sprint 1: accounts on live Supabase

| Task | Story | Owner | Hours |
| --- | --- | --- | --- |
| Create the Supabase project; run schema, triggers, RLS, storage and seed SQL | T-01 | Arvien | 6 |
| Set Supabase env vars on Vercel; confirm preview mode turns off | T-01 | Arvien | 2 |
| Run the SQL rules test against the live database | T-01 | Arvien | 3 |
| Add a GitHub Actions workflow for lint, tsc and vitest on pull requests | T-02 | Arvien | 3 |
| Finish the register form: role choice, validation, email confirmation page | US-01 | Aaron | 6 |
| Test the profile-creation trigger and password policy | US-01 | Arvien | 3 |
| Finish login, logout and role redirects; block suspended accounts | US-02 | Aaron | 5 |
| Wire reset and update password through Supabase email links | US-03 | Aaron | 4 |
| Write unit tests for roles and session guards | US-02 | Aaron | 4 |
| Sprint Review demo script and Sprint 1 report | All | Arvien | 2 |

### Sprint 2: verification and directory

| Task | Story | Owner | Hours |
| --- | --- | --- | --- |
| Upload page: trade category, consent notice, file checks (JPG, PNG, PDF, 5 MB) | US-04 | Aaron | 6 |
| Private bucket policies and signed URLs for documents | US-04 | Arvien | 4 |
| Verification status card with rejection remarks | US-05 | Aaron | 2 |
| Admin verification queue with document preview, approve and reject with remarks | US-06 | Aaron | 6 |
| Record reviewer and timestamp; write audit entries on approve or reject | US-06 | Arvien | 4 |
| Directory query: approved, active workers by trade and barangay, ranked by score | US-07 | Arvien | 5 |
| Directory filters, empty state and pagination | US-07 | Aaron | 4 |
| Worker profile page with portfolio and recent ratings | US-08 | Aaron | 3 |
| Unit tests for upload rules and registration status | US-04, US-06 | Arvien | 4 |

### Sprint 3: booking lifecycle

| Task | Story | Owner | Hours |
| --- | --- | --- | --- |
| Booking request form on the worker profile | US-09 | Aaron | 4 |
| `sendBookingRequest` action and PENDING insert under RLS | US-09 | Arvien | 4 |
| Worker bookings page: incoming list, accept and decline | US-10 | Aaron | 4 |
| Status transition rules in `lib/domain/booking.ts` and DB triggers | US-10, US-11, US-12 | Arvien | 5 |
| Resident bookings page: track status, cancel while PENDING or ACCEPTED | US-11 | Aaron | 4 |
| Mark done (worker) and confirm completion (resident), completed-job count +1 | US-12 | Arvien | 4 |
| Rating form: 1 to 5 stars and comment, one per booking | US-13 | Aaron | 4 |
| Reliability score recompute (Bayesian average) in code and SQL | US-13 | Arvien | 3 |
| Unit tests for booking transitions and rating | US-12, US-13 | Aaron | 4 |

### Sprint 4: worker self-service and moderation

| Task | Story | Owner | Hours |
| --- | --- | --- | --- |
| Profile editor: bio, rates, service area; portfolio photo add and remove | US-14 | Aaron | 5 |
| Public portfolio bucket policies and image size limits | US-14 | Arvien | 2 |
| Worker ratings page with score history | US-15 | Aaron | 2 |
| Report form on profiles and reviews | US-16 | Aaron | 3 |
| Admin reports page: dismiss or confirm violation, suspend account, close report | US-17 | Arvien | 5 |
| User management: search, change role and status, never one's own | US-18 | Arvien | 5 |
| Responsive layouts and accessibility pass (labels, contrast, keyboard) | T-05 | Aaron | 6 |
| Unit tests for report and account rules | US-17, US-18 | Arvien | 3 |

### Sprint 5: release candidate

| Task | Story | Owner | Hours |
| --- | --- | --- | --- |
| Head-admin provisioning of administrator accounts | US-19 | Arvien | 3 |
| Analytics dashboard from `dashboard_stats()` | US-20 | Aaron | 4 |
| Audit log page with filters, read-only for administrators | US-21 | Arvien | 3 |
| Playwright end-to-end tests: register, verify, book, rate | T-03 | Aaron | 6 |
| UAT script, session with Livelihood Desk staff, feedback log | T-04 | Aaron | 5 |
| Fix UAT findings and merge `dev` into `main` | T-04 | Arvien | 6 |
| Final documentation, user manual and defense slides | All | Both | 6 |

## Definition of Done

A story is Done only when every item below holds; otherwise it returns to the backlog at the Sprint Review.

1. All acceptance criteria pass and the behavior matches the story's sequence and activity diagrams.
2. The rule is enforced in both `lib/domain` and the database (trigger or RLS policy).
3. Code is on a feature branch, reviewed and approved by the other member, and merged into `dev` by pull request.
4. `npm run lint`, `tsc` and all unit tests pass in CI; new rules have unit tests.
5. The feature works on the Vercel deployment against live Supabase, on desktop and on a phone-width screen.
6. Forms validate input and show clear error and empty states.
7. `docs/documentation.md` is updated when a screen, table or rule changes.
8. The Product Owner accepts the story in the Sprint Review.

## Scrum events

| Event | When | Length | Output |
| --- | --- | --- | --- |
| Sprint Planning | Monday, day 1 | 1.5 hours | Sprint goal, selected stories, task board |
| Daily Scrum | Every school day, on chat or in person | 15 minutes | Done yesterday, plan today, blockers |
| Backlog Refinement | Wednesday, week 2 | 1 hour | Next sprint's stories estimated and split |
| Sprint Review | Friday, week 2 | 1 hour | Demo on Vercel, accepted stories, `dev` merged into `main` |
| Sprint Retrospective | Friday, week 2 | 30 minutes | One start, one stop, one continue action |

The task board is GitHub Projects (columns: To Do, In Progress, In Review, Done), with one issue per story and a burndown kept in the sprint report.

## Risks

| Risk | Effect | Response |
| --- | --- | --- |
| Two-person team: one member is sick or busy with other subjects | Velocity drops by half | Keep stories at 5 points or less; Sprint 4 has T-05 and US-19 as overflow |
| Supabase free tier limits (storage, email rate) | Uploads or confirmation emails fail during UAT | Compress images, use a custom SMTP sender before Sprint 5 |
| Barangay staff unavailable for UAT | No real acceptance | Book the UAT date in Sprint 3; fall back to classmates as proxy users |
| Next.js 16 API changes | Rework on routing or caching | Check the bundled Next.js docs before changing framework code |
