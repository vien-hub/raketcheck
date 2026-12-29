import type { ReportTarget } from './enums'

// S7/A7 Report Profile or Review: the reasons a resident picks from.
export const REPORT_REASONS = [
  'Fake or misleading profile',
  'Rude or unsafe behavior',
  'Did not show up or abandoned the job',
  'Overcharging or scam',
  'Offensive or false review',
  'Other',
] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

// S7/A7 "Suspend the related account": who a report is about. A reported profile is about its owner; a reported
// review is about its AUTHOR (the resident who booked), never the worker the review describes.
// KEEP IN SYNC with public.report_subject() in docs/database/triggers.sql.
export function reportSubjectId(
  targetType: ReportTarget,
  targetId: string,
  reviewAuthorId: string | undefined,
): string | undefined {
  return targetType === 'PROFILE' ? targetId : reviewAuthorId
}
