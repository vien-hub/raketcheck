import type { ReportTarget } from './enums'

// S7/A7 Report Profile or Review: the reasons a resident picks from.
export const REPORT_REASONS = [
  'Fake or misleading profile',
  'Rude or unsafe behavior',
  'Did not show up or abandoned the job',
  'Marked as done but the job is not finished',
  'Overcharging or scam',
  'Offensive or false review',
  'Other',
] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

// S7/A7 "Suspend the related account": who a report is about. A reported profile is about its owner; a reported
// review is about its AUTHOR (the resident who booked), never the worker the review describes; a reported booking
// (A5: marked as done but not finished) is about its worker.
// KEEP IN SYNC with public.report_subject() in docs/database/triggers.sql.
export function reportSubjectId(
  targetType: ReportTarget,
  targetId: string,
  linked: { reviewAuthorId?: string; bookingWorkerId?: string },
): string | undefined {
  if (targetType === 'PROFILE') return targetId
  return targetType === 'REVIEW' ? linked.reviewAuthorId : linked.bookingWorkerId
}
