import { describe, expect, it } from 'vitest'
import { applyBookingAction, availableActions, canRate, isFutureSchedule } from '@/lib/domain/booking'

const pending = { status: 'PENDING', workerMarkedDone: false } as const
const accepted = { status: 'ACCEPTED', workerMarkedDone: false } as const
const done = { status: 'ACCEPTED', workerMarkedDone: true } as const

describe('booking life cycle (S5, S6, A5, A6)', () => {
  it('lets the worker accept or decline a pending request', () => {
    expect(applyBookingAction(pending, 'accept', 'worker')).toEqual({ ok: true, next: accepted })
    expect(applyBookingAction(pending, 'decline', 'worker')).toMatchObject({ ok: true, next: { status: 'DECLINED' } })
  })

  it('refuses actions from the wrong side', () => {
    expect(applyBookingAction(pending, 'accept', 'resident').ok).toBe(false)
    expect(applyBookingAction(pending, 'cancel', 'worker').ok).toBe(false)
  })

  it('lets the resident cancel only while pending or accepted (A6)', () => {
    expect(applyBookingAction(pending, 'cancel', 'resident').ok).toBe(true)
    expect(applyBookingAction(accepted, 'cancel', 'resident').ok).toBe(true)
    for (const status of ['DECLINED', 'CANCELLED', 'COMPLETED'] as const) {
      expect(applyBookingAction({ status, workerMarkedDone: false }, 'cancel', 'resident').ok).toBe(false)
    }
  })

  it('does not let the resident cancel a job the worker marked as done (A5, A6)', () => {
    expect(applyBookingAction(done, 'cancel', 'resident')).toEqual({
      ok: false,
      reason: 'The worker has marked this job as done. Confirm the completion instead of cancelling.',
    })
  })

  it('needs the worker to mark done before the resident confirms (A5)', () => {
    expect(applyBookingAction(accepted, 'confirmCompletion', 'resident').ok).toBe(false)
    expect(applyBookingAction(accepted, 'markDone', 'worker')).toEqual({ ok: true, next: done })
    expect(applyBookingAction(done, 'markDone', 'worker').ok).toBe(false)
    expect(applyBookingAction(done, 'confirmCompletion', 'resident')).toMatchObject({ ok: true, next: { status: 'COMPLETED' } })
  })

  it('cannot mark a pending request as done', () => {
    expect(applyBookingAction(pending, 'markDone', 'worker').ok).toBe(false)
  })

  it('lists the buttons each side sees', () => {
    expect(availableActions(pending, 'worker')).toEqual(['accept', 'decline'])
    expect(availableActions(pending, 'resident')).toEqual(['cancel'])
    expect(availableActions(accepted, 'worker')).toEqual(['markDone'])
    expect(availableActions(done, 'resident')).toEqual(['confirmCompletion'])
    expect(availableActions({ status: 'COMPLETED', workerMarkedDone: true }, 'resident')).toEqual([])
  })

  it('allows one rating, by the owner, on a completed booking', () => {
    expect(canRate({ status: 'COMPLETED', isOwner: true, alreadyRated: false })).toBe(true)
    expect(canRate({ status: 'COMPLETED', isOwner: false, alreadyRated: false })).toBe(false)
    expect(canRate({ status: 'COMPLETED', isOwner: true, alreadyRated: true })).toBe(false)
    expect(canRate({ status: 'ACCEPTED', isOwner: true, alreadyRated: false })).toBe(false)
  })
})

describe('preferred schedule must be ahead (S5 step 3, A4)', () => {
  const now = new Date('2027-01-10T08:00:00Z')

  it('accepts a schedule later than now, or exactly now', () => {
    expect(isFutureSchedule(new Date('2027-01-11T09:00:00Z'), now)).toBe(true)
    expect(isFutureSchedule(new Date(now), now)).toBe(true)
  })

  it('refuses a schedule in the past', () => {
    expect(isFutureSchedule(new Date('2027-01-10T07:59:59Z'), now)).toBe(false)
  })

  it('refuses an invalid date', () => {
    expect(isFutureSchedule(new Date('not a date'), now)).toBe(false)
  })
})
