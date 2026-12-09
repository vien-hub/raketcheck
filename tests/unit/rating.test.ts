import { describe, expect, it } from 'vitest'
import { isValidStars, reliabilityScore } from '@/lib/domain/rating'

describe('rating rules', () => {
  it('accepts whole stars 1 to 5 only', () => {
    expect([1, 2, 3, 4, 5].every(isValidStars)).toBe(true)
    expect([0, 6, 4.5, NaN, '5'].some(isValidStars)).toBe(false)
  })

  it('is 0 without ratings', () => {
    expect(reliabilityScore([])).toBe(0)
  })

  it('pulls few ratings toward the neutral prior', () => {
    expect(reliabilityScore([5])).toBe(3.5) // (9 + 5) / 4
  })

  it('ranks many good ratings above one perfect rating', () => {
    expect(reliabilityScore(Array(40).fill(5).map((_, i) => (i % 5 === 0 ? 4 : 5)))).toBeGreaterThan(reliabilityScore([5]))
  })

  it('stays within 0..5 and rounds to 2 decimals', () => {
    const s = reliabilityScore([5, 4, 4])
    expect(s).toBe(3.67) // (9 + 13) / 6
    expect(s).toBeLessThanOrEqual(5)
  })
})
