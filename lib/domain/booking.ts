import type { BookingStatus } from './enums'

// Booking life cycle from Sequence Diagrams S5 and S6 and Activity Diagrams A4 to A6.
// The database enforces the same rules (docs/database/triggers.sql, bookings_status_flow); this module lets the
// UI decide which buttons to show and lets the Server Actions answer with a clear message before the round trip.
//
//   PENDING  --worker accepts-->  ACCEPTED  --worker marks done--> (ACCEPTED, workerMarkedDone)
//      |                            |                                     |
//      |--worker declines--> DECLINED                                     '--resident confirms--> COMPLETED
//      '--resident cancels--> CANCELLED <--resident cancels--'
//
// DECLINED, CANCELLED and COMPLETED are final. Once the worker has marked the job as done, the resident can only
// confirm it, not cancel it, so a finished job cannot be wiped out (A5, A6).

export type BookingAction = 'accept' | 'decline' | 'cancel' | 'markDone' | 'confirmCompletion'
export type Actor = 'resident' | 'worker'

export type BookingSnapshot = { status: BookingStatus; workerMarkedDone: boolean }

export type Transition =
  | { ok: true; next: BookingSnapshot }
  | { ok: false; reason: string }

const FINAL: readonly BookingStatus[] = ['DECLINED', 'CANCELLED', 'COMPLETED']

export function isFinal(status: BookingStatus): boolean {
  return FINAL.includes(status)
}

const ACTOR_OF: Record<BookingAction, Actor> = {
  accept: 'worker',
  decline: 'worker',
  markDone: 'worker',
  cancel: 'resident',
  confirmCompletion: 'resident',
}

export function actorFor(action: BookingAction): Actor {
  return ACTOR_OF[action]
}

export function applyBookingAction(current: BookingSnapshot, action: BookingAction, actor: Actor): Transition {
  if (ACTOR_OF[action] !== actor) return { ok: false, reason: `Only the ${ACTOR_OF[action]} can do that.` }
  if (isFinal(current.status)) return { ok: false, reason: 'This booking is already closed.' }

  switch (action) {
    case 'accept':
    case 'decline':
      if (current.status !== 'PENDING') return { ok: false, reason: 'Only a pending request can be accepted or declined.' }
      return { ok: true, next: { status: action === 'accept' ? 'ACCEPTED' : 'DECLINED', workerMarkedDone: false } }

    case 'cancel':
      // A6: "Status is Pending or Accepted?" (final states were rejected above), and not after the worker marked done.
      if (current.workerMarkedDone) {
        return { ok: false, reason: 'The worker has marked this job as done. Confirm the completion instead of cancelling.' }
      }
      return { ok: true, next: { status: 'CANCELLED', workerMarkedDone: current.workerMarkedDone } }

    case 'markDone':
      if (current.status !== 'ACCEPTED') return { ok: false, reason: 'Only an accepted booking can be marked as done.' }
      if (current.workerMarkedDone) return { ok: false, reason: 'This job is already marked as done.' }
      return { ok: true, next: { status: 'ACCEPTED', workerMarkedDone: true } }

    case 'confirmCompletion':
      if (current.status !== 'ACCEPTED' || !current.workerMarkedDone) {
        return { ok: false, reason: 'The worker has not marked this job as done yet.' }
      }
      return { ok: true, next: { status: 'COMPLETED', workerMarkedDone: true } }
  }
}

/** The actions the given side may take now; drives which buttons a booking row shows. */
export function availableActions(current: BookingSnapshot, actor: Actor): BookingAction[] {
  const all: BookingAction[] = ['accept', 'decline', 'markDone', 'cancel', 'confirmCompletion']
  return all.filter((a) => applyBookingAction(current, a, actor).ok)
}

/** A5: a rating is accepted only from the booking owner, on a completed booking, once. */
export function canRate(input: {
  status: BookingStatus
  isOwner: boolean
  alreadyRated: boolean
}): boolean {
  return input.isOwner && input.status === 'COMPLETED' && !input.alreadyRated
}

// S5 step 3 / A4 "Check worker is verified and date is ahead": a new booking needs a preferred schedule that is
// not in the past. The database checks the same on insert (bookings_status_flow, "invalid schedule").
export function isFutureSchedule(schedule: Date, now: Date = new Date()): boolean {
  return !Number.isNaN(schedule.getTime()) && schedule.getTime() >= now.getTime()
}

// ---------- A5 follow-up on a job the worker marked as done ----------
// The resident is the one who acts: confirm the completion, or report a problem with the job (a BOOKING report to
// the Livelihood Desk). If they do neither for CONFIRMATION_REMINDER_BUSINESS_DAYS business days, the system
// reminds them. It is a reminder only: the system never confirms or changes a booking by itself.

export const CONFIRMATION_REMINDER_BUSINESS_DAYS = 3

// Weekends are counted in Philippine time (UTC+8, no daylight saving). Public holidays are not skipped.
const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

function isWeekendInManila(time: number): boolean {
  const day = new Date(time + MANILA_OFFSET_MS).getUTCDay()
  return day === 0 || day === 6
}

/** The moment `days` business days (Monday to Friday) after `from`, at the same time of day. */
export function addBusinessDays(from: Date, days: number): Date {
  let time = from.getTime()
  let left = days
  while (left > 0) {
    time += DAY_MS
    if (!isWeekendInManila(time)) left--
  }
  return new Date(time)
}

/** A5: the resident may report a problem only on their own job that waits for their confirmation (DB: reports_rules). */
export function canReportJob(current: BookingSnapshot): boolean {
  return current.status === 'ACCEPTED' && current.workerMarkedDone
}

export type ConfirmationFollowUp =
  | { kind: 'none' }
  | { kind: 'reported' }
  | { kind: 'waiting'; remindAt: Date }
  | { kind: 'reminder'; since: Date }

/** What the resident sees on a job the worker marked as done. */
export function confirmationFollowUp(input: {
  status: BookingStatus
  workerMarkedDone: boolean
  workerMarkedDoneAt: Date | null
  reported: boolean
  now?: Date
}): ConfirmationFollowUp {
  if (!canReportJob(input)) return { kind: 'none' }
  if (input.reported) return { kind: 'reported' }
  if (!input.workerMarkedDoneAt || Number.isNaN(input.workerMarkedDoneAt.getTime())) return { kind: 'none' }
  const remindAt = addBusinessDays(input.workerMarkedDoneAt, CONFIRMATION_REMINDER_BUSINESS_DAYS)
  const now = input.now ?? new Date()
  return now.getTime() >= remindAt.getTime() ? { kind: 'reminder', since: remindAt } : { kind: 'waiting', remindAt }
}
