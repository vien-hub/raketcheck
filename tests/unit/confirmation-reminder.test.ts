import { describe, expect, it } from 'vitest'
import { addBusinessDays, canReportJob, confirmationFollowUp } from '@/lib/domain/booking'

// Times are in UTC; weekends are counted in Philippine time (UTC+8).
// 2027-01-04 is a Monday, 2027-01-08 a Friday.
const at = (iso: string) => new Date(iso)

describe('addBusinessDays (Monday to Friday, Philippine time)', () => {
  it('adds weekdays within a week', () => {
    expect(addBusinessDays(at('2027-01-04T02:00:00Z'), 3)).toEqual(at('2027-01-07T02:00:00Z')) // Mon -> Thu
  })

  it('skips the weekend', () => {
    expect(addBusinessDays(at('2027-01-07T02:00:00Z'), 3)).toEqual(at('2027-01-12T02:00:00Z')) // Thu -> Tue
    expect(addBusinessDays(at('2027-01-08T02:00:00Z'), 3)).toEqual(at('2027-01-13T02:00:00Z')) // Fri -> Wed
  })

  it('treats a Saturday mark-done as starting the next week', () => {
    expect(addBusinessDays(at('2027-01-09T02:00:00Z'), 3)).toEqual(at('2027-01-13T02:00:00Z')) // Sat -> Wed
  })

  it('uses the Philippine date, not the UTC date', () => {
    // Friday 2027-01-08 20:00 UTC is already Saturday 04:00 in Manila, so the count starts on Monday and ends on
    // Wednesday 04:00 Manila, which is Tuesday 2027-01-12 20:00 UTC (a UTC-only count would give Wednesday 20:00).
    expect(addBusinessDays(at('2027-01-08T20:00:00Z'), 3)).toEqual(at('2027-01-12T20:00:00Z'))
  })
})

describe('A5 confirmation follow-up (reminder only)', () => {
  const markedDoneAt = at('2027-01-04T02:00:00Z') // Monday; reminder due Thursday 2027-01-07 02:00 UTC
  const base = { status: 'ACCEPTED', workerMarkedDone: true, workerMarkedDoneAt: markedDoneAt, reported: false } as const

  it('waits before 3 business days have passed', () => {
    expect(confirmationFollowUp({ ...base, now: at('2027-01-07T01:59:59Z') })).toEqual({
      kind: 'waiting',
      remindAt: at('2027-01-07T02:00:00Z'),
    })
  })

  it('reminds once 3 business days have passed', () => {
    expect(confirmationFollowUp({ ...base, now: at('2027-01-07T02:00:00Z') })).toEqual({
      kind: 'reminder',
      since: at('2027-01-07T02:00:00Z'),
    })
  })

  it('does not remind after the resident reported a problem', () => {
    expect(confirmationFollowUp({ ...base, reported: true, now: at('2027-02-01T00:00:00Z') })).toEqual({ kind: 'reported' })
  })

  it('shows nothing when the job is not waiting for confirmation', () => {
    const now = at('2027-02-01T00:00:00Z')
    expect(confirmationFollowUp({ ...base, workerMarkedDone: false, now })).toEqual({ kind: 'none' })
    expect(confirmationFollowUp({ ...base, status: 'COMPLETED', now })).toEqual({ kind: 'none' })
    expect(confirmationFollowUp({ ...base, workerMarkedDoneAt: null, now })).toEqual({ kind: 'none' })
  })
})

describe('canReportJob (A5)', () => {
  it('only a job the worker marked as done and the resident has not confirmed', () => {
    expect(canReportJob({ status: 'ACCEPTED', workerMarkedDone: true })).toBe(true)
    expect(canReportJob({ status: 'ACCEPTED', workerMarkedDone: false })).toBe(false)
    expect(canReportJob({ status: 'COMPLETED', workerMarkedDone: true })).toBe(false)
    expect(canReportJob({ status: 'PENDING', workerMarkedDone: false })).toBe(false)
  })
})
