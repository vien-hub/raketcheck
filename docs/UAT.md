# RaketCheck User Acceptance Test (T-04)

Run on the live site with Livelihood Desk staff and two or three sample residents and workers, after every open
pull request is merged, the migrations are applied, and the email sender is set up (`docs/STATUS.md`, "Needs a
person"). One person reads the steps aloud; the participant does them on their own phone where possible.

- **Site:** https://raketcheck.vercel.app
- **Accounts:** real inboxes are needed for the emails. Use fictional names, and delete the accounts afterwards.
- **Record:** mark each row Pass or Fail. Write every comment, even small ones, in the feedback log at the end.
- **Pass mark:** every High story passes. A failed Medium or Low story is fixed or moved to the next release by
  the Product Owner.

## Tester details

| Date | Facilitator | Participants (role) | Devices |
| --- | --- | --- | --- |
| | | | |

## Account access

| # | Story | Steps | Expected | Pass / Fail |
| --- | --- | --- | --- | --- |
| 1 | US-01 (High) | Register as a Resident, then as a Skilled Worker; open each confirmation email | Sign-in page says the email is confirmed. Signing in before confirming is refused | |
| 2 | US-02 (High) | Sign in with each account | The resident lands on `/resident`, the worker on `/worker` | |
| 3 | US-03 (Medium) | Forgot password, open the email, set a new password, sign in with it | The new password works | |

## Worker verification

| # | Story | Steps | Expected | Pass / Fail |
| --- | --- | --- | --- | --- |
| 4 | US-04 (High) | As the worker: choose a trade, read the privacy notice, tick consent, upload an ID and a clearance (JPG, PNG or PDF, under 5 MB). Also try a 6 MB file | Status becomes Pending. The large file is refused with a clear message | |
| 5 | US-06 (High) | As the administrator: open the Verification Queue, view both documents, reject without remarks, then reject with remarks | Rejecting without remarks is refused; with remarks it works | |
| 6 | US-05 (High) | As the worker: open Verification | The rejection and the remarks are shown. Re-upload, and the status is Pending again | |
| 7 | US-06 (High) | As the administrator: approve the worker | The worker shows as Barangay-Verified | |

## Directory and booking

| # | Story | Steps | Expected | Pass / Fail |
| --- | --- | --- | --- | --- |
| 8 | US-07 (High) | As the resident: search by trade and by purok | Only approved, active workers, highest score first | |
| 9 | US-08 (High) | Open the worker's profile | Trade, services, rates, portfolio and reviews are shown | |
| 10 | US-09 (High) | Send a booking request for tomorrow at 10:00 AM. Also try a past date | The booking shows **10:00 AM** in My Bookings, as Pending. The past date cannot be picked or is refused | |
| 11 | US-10 (High) | As the worker: open Bookings, decline one request and accept another | Statuses change to Declined and Accepted; the resident sees them | |
| 12 | US-11 (Medium) | As the resident: cancel a pending or accepted booking | It becomes Cancelled | |
| 13 | US-12 (High) | As the worker: mark the accepted job as done. As the resident: check that Cancel is gone, then confirm | Only confirming is possible; the booking becomes Completed and the worker's completed jobs go up by 1 | |
| 14 | US-13 (High) | As the resident: rate the job 1 to 5 stars with a comment; try to rate it again | The rating appears on the worker's profile and the score changes. A second rating is refused | |
| 15 | A5 follow-up | With a job marked done and not confirmed: use "Report a problem with this job" | The report reaches the administrator as "Unfinished job by …". (The 3-business-day reminder can only be seen after 3 working days.) | |

## Worker self-service

| # | Story | Steps | Expected | Pass / Fail |
| --- | --- | --- | --- | --- |
| 16 | US-14 (Medium) | Edit the profile, rates and portfolio photos | Changes appear on the public profile | |
| 17 | US-15 (Medium) | Open Ratings | Every rating and the reliability score are shown | |

## Reports and administration

| # | Story | Steps | Expected | Pass / Fail |
| --- | --- | --- | --- | --- |
| 18 | US-16 (Medium) | As the resident: report a worker's profile, then a review | Both appear in the administrator's Reports as Open | |
| 19 | US-17 (Medium) | As the administrator: dismiss one report; confirm the violation on the other | Dismissed closes it. Confirming suspends the right account (the profile owner, or the review's author), and that account can no longer sign in | |
| 20 | US-18 (Medium) | Change a user's role; suspend and reactivate an account; try to change your own account | Changes save. Changing your own account is refused | |
| 21 | US-19 (Low) | As the head administrator: provision a new administrator account | The new administrator can sign in and reach `/admin` | |
| 22 | US-20 (Low) | Open Analytics | Counts match what was done in this test | |
| 23 | US-21 (Low) | Open the Audit Log | Every action above is listed, newest first | |

## Phone and accessibility (T-05)

| # | Steps | Expected | Pass / Fail |
| --- | --- | --- | --- |
| 24 | Do rows 8 to 14 on a phone, on mobile data | Every page fits the screen and stays usable | |
| 25 | Switch to dark mode; look at the logo, buttons and badges | Everything is readable | |

## Feedback log

| # | Row | Who | What they said or did | Severity (blocker, major, minor) | Decision (fix now, next release, no change) |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | | |

## Sign-off

| Role | Name | Decision (accept, accept with fixes, reject) | Date |
| --- | --- | --- | --- |
| Product Owner | | | |
| Livelihood Desk representative | | | |
