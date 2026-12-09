// Rating rules (Class Diagram C1: Rating.stars : Integer {1..5}) and the reliability score that A5 recomputes
// after every rating ("Recompute reliability score", then "Update directory ranking").
//
// Reliability score: a Bayesian average of the stars, so a worker with one 5-star job does not outrank a worker
// with forty 4.8-star jobs. PRIOR_COUNT imaginary ratings of PRIOR_MEAN stars are added to the real ones.
// Range 0..5, rounded to 2 decimals; 0 when the worker has no ratings yet.
// KEEP IN SYNC with private.recompute_reliability() in docs/database/triggers.sql.

export const MIN_STARS = 1
export const MAX_STARS = 5
export const MAX_COMMENT_LENGTH = 500

export const PRIOR_MEAN = 3
export const PRIOR_COUNT = 3

export function isValidStars(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= MIN_STARS && value <= MAX_STARS
}

export function reliabilityScore(stars: readonly number[]): number {
  if (stars.length === 0) return 0
  const sum = stars.reduce((a, b) => a + b, 0)
  const score = (PRIOR_MEAN * PRIOR_COUNT + sum) / (PRIOR_COUNT + stars.length)
  return Math.round(score * 100) / 100
}
