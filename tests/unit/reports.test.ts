import { describe, expect, it } from 'vitest'
import { REPORT_REASONS, reportSubjectId } from '@/lib/domain/reports'

describe('report subject (S7, A7)', () => {
  it('a reported profile is about its owner', () => {
    expect(reportSubjectId('PROFILE', 'worker-1', undefined)).toBe('worker-1')
  })

  it('a reported review is about its author, not the reviewed worker', () => {
    expect(reportSubjectId('REVIEW', 'rating-9', 'resident-7')).toBe('resident-7')
  })

  it('a review whose author cannot be found has no subject', () => {
    expect(reportSubjectId('REVIEW', 'rating-9', undefined)).toBeUndefined()
  })

  it('offers an Other reason', () => {
    expect(REPORT_REASONS).toContain('Other')
  })
})
