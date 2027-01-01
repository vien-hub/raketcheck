// The enumerations of Class Diagram C1 (RaketCheck Domain Model). Values match the Postgres enum types in
// docs/database/schema.sql exactly, so they can be stored and compared without mapping.

export const ROLES = ['RESIDENT', 'SKILLED_WORKER', 'ADMINISTRATOR'] as const
export type Role = (typeof ROLES)[number]

export const ACCOUNT_STATUSES = ['ACTIVE', 'DEACTIVATED', 'SUSPENDED'] as const
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number]

export const VERIFICATION_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number]

export const TRADE_CATEGORIES = [
  'PLUMBING_WATERWORKS',
  'ELECTRICAL_APPLIANCE_REPAIR',
  'CARPENTRY_MASONRY',
  'HOUSEHOLD_UTILITY_HELP',
  'MOTORCYCLE_BIKE_REPAIR',
] as const
export type TradeCategory = (typeof TRADE_CATEGORIES)[number]

export const BOOKING_STATUSES = ['PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'COMPLETED'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const REPORT_STATUSES = ['OPEN', 'DISMISSED', 'RESOLVED'] as const
export type ReportStatus = (typeof REPORT_STATUSES)[number]

// Report targets: the Use Case "Report Profile or Review" lets a resident report a worker profile or a rating;
// BOOKING is a job the worker marked as done that the resident says is not finished (A5 follow-up).
export const REPORT_TARGETS = ['PROFILE', 'REVIEW', 'BOOKING'] as const
export type ReportTarget = (typeof REPORT_TARGETS)[number]

// VerificationDocument has multiplicity 2 per SkilledWorker: one government ID and one barangay clearance.
export const DOCUMENT_TYPES = ['GOVERNMENT_ID', 'BARANGAY_CLEARANCE'] as const
export type DocumentType = (typeof DOCUMENT_TYPES)[number]

export const ROLE_LABEL: Record<Role, string> = {
  RESIDENT: 'Resident',
  SKILLED_WORKER: 'Skilled Worker',
  ADMINISTRATOR: 'Barangay Administrator',
}

export const TRADE_LABEL: Record<TradeCategory, string> = {
  PLUMBING_WATERWORKS: 'Plumbing and Waterworks',
  ELECTRICAL_APPLIANCE_REPAIR: 'Electrical and Appliance Repair',
  CARPENTRY_MASONRY: 'Carpentry and Masonry',
  HOUSEHOLD_UTILITY_HELP: 'Household and Utility Help',
  MOTORCYCLE_BIKE_REPAIR: 'Motorcycle and Bike Repair',
}

export const DOCUMENT_LABEL: Record<DocumentType, string> = {
  GOVERNMENT_ID: 'Government ID',
  BARANGAY_CLEARANCE: 'Barangay Clearance',
}

/** "PENDING" -> "Pending", "SKILLED_WORKER" -> "Skilled worker". For badges and tables. */
export function humanize(value: string): string {
  const s = value.toLowerCase().replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value)
}
