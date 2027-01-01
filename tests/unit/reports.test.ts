import { describe, expect, it } from 'vitest'
import { REPORT_REASONS, reportSubjectId } from '@/lib/domain/reports'

describe('report subject (S7, A7)', () => {
  it('a reported profile is about its owner', () => {
    expect(reportSubjectId('PROFILE', 'worker-1', {})).toBe('worker-1')
  })

  it('a reported review is about its author, not the reviewed worker', () => {
    expect(reportSubjectId('REVIEW', 'rating-9', { reviewAuthorId: 'resident-7', bookingWorkerId: 'worker-1' })).toBe('resident-7')
  })

  it('a reported booking (A5: marked done, not finished) is about its worker', () => {
    expect(reportSubjectId('BOOKING', 'booking-3', { bookingWorkerId: 'worker-1' })).toBe('worker-1')
  })

  it('a review or booking that cannot be found has no subject', () => {
    expect(reportSubjectId('REVIEW', 'rating-9', {})).toBeUndefined()
    expect(reportSubjectId('BOOKING', 'booking-3', {})).toBeUndefined()
  })

  it('offers an Other reason and an unfinished-job reason', () => {
    expect(REPORT_REASONS).toContain('Other')
    expect(REPORT_REASONS).toContain('Marked as done but the job is not finished')
  })
})
