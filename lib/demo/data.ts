// Fictional sample data for preview mode (lib/demo/mode.ts). Names, numbers and places are made up.
import type { CurrentProfile } from '@/lib/auth/session'
import type { BookingRow } from '@/lib/data/bookings'
import type { DirectoryEntry, WorkerProfile } from '@/lib/data/directory'
import type { MyWorker } from '@/lib/data/worker'
import type { AuditEntry, DashboardStats, ReportItem, UserRow, VerificationItem } from '@/lib/data/admin'
import type { Role } from '@/lib/domain/enums'
import { DEMO_USER_ID } from './mode'

const days = (n: number) => new Date(Date.UTC(2026, 11, 9, 2, 0) + n * 86_400_000).toISOString()

export const DEMO_PROFILES: Record<Role, CurrentProfile> = {
  RESIDENT: {
    id: DEMO_USER_ID.RESIDENT,
    email: 'rosa.resident@raketcheck.test',
    fullName: 'Rosa Dimaculangan',
    purokZone: 'Purok 1',
    contactNumber: '09170000002',
    role: 'RESIDENT',
    isHeadAdmin: false,
  },
  SKILLED_WORKER: {
    id: DEMO_USER_ID.SKILLED_WORKER,
    email: 'willy.worker@raketcheck.test',
    fullName: 'Wilfredo Santos',
    purokZone: 'Purok 2',
    contactNumber: '09170000003',
    role: 'SKILLED_WORKER',
    isHeadAdmin: false,
  },
  ADMINISTRATOR: {
    id: DEMO_USER_ID.ADMINISTRATOR,
    email: 'livelihood.desk@raketcheck.test',
    fullName: 'Liza Mercado',
    purokZone: 'Barangay Hall',
    contactNumber: '09170000001',
    role: 'ADMINISTRATOR',
    isHeadAdmin: true,
  },
}

const w = (id: number) => `d0000000-0000-4000-8000-${String(100 + id).padStart(12, '0')}`

export const DEMO_WORKERS: (DirectoryEntry & { bio: string })[] = [
  { workerId: w(1), fullName: 'Wilfredo Santos', purokZone: 'Purok 2', tradeCategory: 'PLUMBING_WATERWORKS', subServices: ['Pipe repair', 'Faucet installation', 'Septic declogging'], serviceRates: '₱500 per visit, materials not included', reliabilityScore: 4.52, completedJobs: 38, bio: 'Plumber for 12 years. Available weekdays and Saturday mornings.' },
  { workerId: w(2), fullName: 'Ernesto Villanueva', purokZone: 'Purok 4', tradeCategory: 'ELECTRICAL_APPLIANCE_REPAIR', subServices: ['Aircon cleaning', 'Wiring repair', 'Electric fan repair'], serviceRates: '₱600 aircon cleaning; repairs quoted on site', reliabilityScore: 4.41, completedJobs: 27, bio: 'TESDA NC II electrician. I bring my own tools.' },
  { workerId: w(3), fullName: 'Marites Aquino', purokZone: 'Purok 1', tradeCategory: 'HOUSEHOLD_UTILITY_HELP', subServices: ['General cleaning', 'Laundry', 'Errands'], serviceRates: '₱450 half day, ₱800 whole day', reliabilityScore: 4.36, completedJobs: 51, bio: 'Reliable household help, references available from Purok 1 neighbors.' },
  { workerId: w(4), fullName: 'Rodel Bautista', purokZone: 'Purok 3', tradeCategory: 'CARPENTRY_MASONRY', subServices: ['Cabinet making', 'Roof repair', 'Tiling'], serviceRates: '₱900 per day', reliabilityScore: 4.05, completedJobs: 19, bio: 'Carpentry and small masonry jobs. Free estimate within the barangay.' },
  { workerId: w(5), fullName: 'Jun Reyes', purokZone: 'Purok 5', tradeCategory: 'MOTORCYCLE_BIKE_REPAIR', subServices: ['Change oil', 'Brake repair', 'Tire vulcanizing'], serviceRates: '₱150 change oil labor; parts at cost', reliabilityScore: 3.88, completedJobs: 12, bio: 'Motorcycle mechanic. Home service for flat tires.' },
  { workerId: w(6), fullName: 'Celia Navarro', purokZone: 'Purok 2', tradeCategory: 'HOUSEHOLD_UTILITY_HELP', subServices: ['Cooking for events', 'General cleaning'], serviceRates: '₱700 per event (up to 30 guests)', reliabilityScore: 3.5, completedJobs: 1, bio: 'New on RaketCheck. Catering helper for birthdays and fiestas.' },
]

const REVIEWS = [
  { stars: 5, comment: 'Fixed our leaking pipe in under an hour. Very polite.' },
  { stars: 4, comment: 'Good work, arrived 30 minutes late but texted ahead.' },
  { stars: 5, comment: 'Mabilis at malinis magtrabaho. Recommended!' },
]

export function demoWorkerProfile(workerId: string): WorkerProfile | null {
  const found = DEMO_WORKERS.find((x) => x.workerId === workerId)
  if (!found) return null
  return {
    ...found,
    photos: [],
    reviews: REVIEWS.map((r, i) => ({ ratingId: `${workerId.slice(0, 24)}${String(900 + i).padStart(12, '0')}`, ...r, createdAt: days(-5 - i * 9) })),
  }
}

const booking = (b: Partial<BookingRow> & Pick<BookingRow, 'bookingId' | 'status'>): BookingRow => ({
  otherPartyName: '',
  otherPartyPurok: '',
  otherPartyId: '',
  serviceDescription: '',
  preferredSchedule: days(2),
  workerMarkedDone: false,
  workerMarkedDoneAt: null,
  reported: false,
  createdAt: days(-1),
  rating: null,
  ...b,
})

export const DEMO_RESIDENT_BOOKINGS: BookingRow[] = [
  booking({ bookingId: 'b1', status: 'ACCEPTED', workerMarkedDone: true, workerMarkedDoneAt: days(-6), otherPartyName: 'Wilfredo Santos', otherPartyPurok: 'Purok 2', otherPartyId: w(1), serviceDescription: 'Kitchen sink is leaking under the cabinet.', preferredSchedule: days(-1) }),
  booking({ bookingId: 'b2', status: 'PENDING', otherPartyName: 'Ernesto Villanueva', otherPartyPurok: 'Purok 4', otherPartyId: w(2), serviceDescription: 'Clean two window-type aircons before the holidays.', preferredSchedule: days(3) }),
  booking({ bookingId: 'b3', status: 'COMPLETED', workerMarkedDone: true, otherPartyName: 'Marites Aquino', otherPartyPurok: 'Purok 1', otherPartyId: w(3), serviceDescription: 'Whole-day general cleaning after the fiesta.', preferredSchedule: days(-10), rating: { stars: 5, comment: 'Very thorough, will book again.' } }),
  booking({ bookingId: 'b4', status: 'CANCELLED', otherPartyName: 'Jun Reyes', otherPartyPurok: 'Purok 5', otherPartyId: w(5), serviceDescription: 'Flat tire on my motorcycle.', preferredSchedule: days(-4) }),
]

export const DEMO_WORKER_BOOKINGS: BookingRow[] = [
  booking({ bookingId: 'b5', status: 'PENDING', otherPartyName: 'Rosa Dimaculangan', otherPartyPurok: 'Purok 1', serviceDescription: 'Install a new faucet in the bathroom.', preferredSchedule: days(1) }),
  booking({ bookingId: 'b6', status: 'PENDING', otherPartyName: 'Benjie Castillo', otherPartyPurok: 'Purok 3', serviceDescription: 'Clogged drain in the laundry area.', preferredSchedule: days(2) }),
  booking({ bookingId: 'b7', status: 'ACCEPTED', otherPartyName: 'Nora Pascual', otherPartyPurok: 'Purok 2', serviceDescription: 'Replace the water pipe to the outdoor tank.', preferredSchedule: days(0) }),
  booking({ bookingId: 'b8', status: 'COMPLETED', workerMarkedDone: true, otherPartyName: 'Rosa Dimaculangan', otherPartyPurok: 'Purok 1', serviceDescription: 'Fix leaking toilet tank.', preferredSchedule: days(-20), rating: { stars: 5, comment: 'Fixed our leaking pipe in under an hour. Very polite.' } }),
]

export const DEMO_MY_WORKER: MyWorker = {
  tradeCategory: 'PLUMBING_WATERWORKS',
  subServices: DEMO_WORKERS[0].subServices,
  serviceRates: DEMO_WORKERS[0].serviceRates,
  bio: DEMO_WORKERS[0].bio,
  verificationStatus: 'APPROVED',
  verificationRemarks: null,
  reviewedAt: days(-60),
  submittedAt: days(-62),
  reliabilityScore: 4.52,
  completedJobs: 38,
  documents: [
    { type: 'GOVERNMENT_ID', uploadedAt: days(-62) },
    { type: 'BARANGAY_CLEARANCE', uploadedAt: days(-62) },
  ],
  photos: [],
  ratings: REVIEWS.map((r, i) => ({ ratingId: `r${i}`, ...r, createdAt: days(-5 - i * 9) })),
}

export const DEMO_VERIFICATION_QUEUE: VerificationItem[] = [
  { workerId: w(11), fullName: 'Arnel Dizon', email: 'arnel.dizon@raketcheck.test', contactNumber: '09171112222', purokZone: 'Purok 6', tradeCategory: 'CARPENTRY_MASONRY', subServices: ['Door repair', 'Ceiling repair'], submittedAt: days(-2), documents: [{ type: 'GOVERNMENT_ID', url: null }, { type: 'BARANGAY_CLEARANCE', url: null }] },
  { workerId: w(12), fullName: 'Grace Lopez', email: 'grace.lopez@raketcheck.test', contactNumber: '09173334444', purokZone: 'Purok 3', tradeCategory: 'HOUSEHOLD_UTILITY_HELP', subServices: ['Babysitting', 'Laundry'], submittedAt: days(-1), documents: [{ type: 'GOVERNMENT_ID', url: null }, { type: 'BARANGAY_CLEARANCE', url: null }] },
]

export const DEMO_REPORTS: ReportItem[] = [
  { reportId: 'p1', targetType: 'PROFILE', targetId: w(5), reason: 'Overcharging or scam: asked for full payment before the job.', status: 'OPEN', reporterName: 'Benjie Castillo', createdAt: days(-1), resolution: null, subject: { id: w(5), name: 'Jun Reyes', accountStatus: 'ACTIVE' }, reviewText: null, bookingText: null },
  { reportId: 'p2', targetType: 'REVIEW', targetId: 'r9', reason: 'Offensive or false review', status: 'DISMISSED', reporterName: 'Nora Pascual', createdAt: days(-8), resolution: 'No violation found.', subject: { id: w(20), name: 'Benjie Castillo', accountStatus: 'ACTIVE' }, reviewText: '3★ Okay lang.', bookingText: null },
]

export const DEMO_USERS: UserRow[] = [
  ...Object.values(DEMO_PROFILES).map((p) => ({ userId: p.id, fullName: p.fullName, email: p.email, purokZone: p.purokZone, role: p.role, accountStatus: 'ACTIVE' as const, createdAt: days(-90) })),
  ...DEMO_WORKERS.slice(1).map((x) => ({ userId: x.workerId, fullName: x.fullName, email: `${x.fullName.split(' ')[0].toLowerCase()}@raketcheck.test`, purokZone: x.purokZone, role: 'SKILLED_WORKER' as const, accountStatus: 'ACTIVE' as const, createdAt: days(-70) })),
  { userId: w(20), fullName: 'Benjie Castillo', email: 'benjie@raketcheck.test', purokZone: 'Purok 3', role: 'RESIDENT', accountStatus: 'ACTIVE', createdAt: days(-30) },
  { userId: w(21), fullName: 'Dodong Ramos', email: 'dodong@raketcheck.test', purokZone: 'Purok 6', role: 'SKILLED_WORKER', accountStatus: 'SUSPENDED', createdAt: days(-40) },
]

export const DEMO_AUDIT: AuditEntry[] = [
  { id: 6, performedAt: days(-1), actor: 'Benjie Castillo', action: 'REPORT_FILED', targetTable: 'reports', targetId: null, details: { target_type: 'PROFILE' } },
  { id: 5, performedAt: days(-2), actor: 'Arnel Dizon', action: 'DOCUMENTS_SUBMITTED', targetTable: 'skilled_workers', targetId: null, details: {} },
  { id: 4, performedAt: days(-3), actor: 'Rosa Dimaculangan', action: 'BOOKING_REQUESTED', targetTable: 'bookings', targetId: null, details: {} },
  { id: 3, performedAt: days(-5), actor: 'Liza Mercado', action: 'ACCOUNT_SUSPENDED', targetTable: 'profiles', targetId: null, details: { from: 'ACTIVE', to: 'SUSPENDED' } },
  { id: 2, performedAt: days(-9), actor: 'Rosa Dimaculangan', action: 'RATING_ADDED', targetTable: 'ratings', targetId: null, details: { stars: 5 } },
  { id: 1, performedAt: days(-60), actor: 'Liza Mercado', action: 'WORKER_APPROVED', targetTable: 'skilled_workers', targetId: null, details: { remarks: null } },
]

export const DEMO_STATS: DashboardStats = {
  residents: 42,
  workers: 9,
  verifiedWorkers: 6,
  pendingVerifications: 2,
  openReports: 1,
  suspendedAccounts: 1,
  bookingsByStatus: { PENDING: 5, ACCEPTED: 3, DECLINED: 2, CANCELLED: 4, COMPLETED: 148 },
  workersByTrade: { PLUMBING_WATERWORKS: 1, ELECTRICAL_APPLIANCE_REPAIR: 1, CARPENTRY_MASONRY: 1, HOUSEHOLD_UTILITY_HELP: 2, MOTORCYCLE_BIKE_REPAIR: 1 },
  averageRating: 4.38,
}
