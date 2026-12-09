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
