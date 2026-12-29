import { createClient } from '@/lib/supabase/server'
import type { AccountStatus, DocumentType, ReportStatus, ReportTarget, Role, TradeCategory } from '@/lib/domain/enums'
import type { Json } from '@/types/database.types'
import { isDemoMode } from '@/lib/demo/mode'
import { reportSubjectId } from '@/lib/domain/reports'
import { DEMO_AUDIT, DEMO_REPORTS, DEMO_STATS, DEMO_USERS, DEMO_VERIFICATION_QUEUE } from '@/lib/demo/data'

// Reads for the Barangay Administrator (Livelihood Desk). RLS lets only administrators see these rows.
// Import from Server Components only.

// ---------- S3 Review Worker Verification Queue ----------
export type VerificationItem = {
  workerId: string
  fullName: string
  email: string
  contactNumber: string
  purokZone: string
  tradeCategory: TradeCategory | null
  subServices: string[]
  submittedAt: string
  documents: { type: DocumentType; url: string | null }[]
}

const SIGNED_URL_SECONDS = 10 * 60

export async function getVerificationQueue(): Promise<VerificationItem[] | null> {
  if (isDemoMode()) return DEMO_VERIFICATION_QUEUE
  const supabase = await createClient()
  const { data: workers, error } = await supabase
    .from('skilled_workers')
    .select('worker_id, trade_category, sub_services, submitted_at, profiles!skilled_workers_worker_id_fkey!inner(full_name, email, contact_number, purok_zone)')
    .eq('verification_status', 'PENDING')
    .not('submitted_at', 'is', null)
    .order('submitted_at', { ascending: true })
  if (error) return null
  if (workers.length === 0) return []

  const { data: docs } = await supabase
    .from('verification_documents')
    .select('worker_id, document_type, file_path')
    .in('worker_id', workers.map((w) => w.worker_id))

  // VerificationDocument.getSignedUrl(): short-lived links to the private bucket.
  const paths = (docs ?? []).map((d) => d.file_path)
  const { data: signed } = paths.length
    ? await supabase.storage.from('verification-docs').createSignedUrls(paths, SIGNED_URL_SECONDS)
    : { data: [] as { path: string | null; signedUrl: string }[] }
  const urlByPath = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]))

  return workers.map((w) => {
    const p = Array.isArray(w.profiles) ? w.profiles[0] : w.profiles
    return {
      workerId: w.worker_id,
      fullName: p?.full_name ?? '',
      email: p?.email ?? '',
      contactNumber: p?.contact_number ?? '',
      purokZone: p?.purok_zone ?? '',
      tradeCategory: w.trade_category,
      subServices: w.sub_services,
      submittedAt: w.submitted_at!,
      documents: (docs ?? [])
        .filter((d) => d.worker_id === w.worker_id)
        .map((d) => ({ type: d.document_type, url: urlByPath.get(d.file_path) ?? null })),
    }
  })
}

// ---------- S7 Review Reports ----------
export type ReportItem = {
  reportId: string
  targetType: ReportTarget
  targetId: string
  reason: string
  status: ReportStatus
  reporterName: string
  createdAt: string
  resolution: string | null
  /** The owner of the reported profile, the author of the reported review, or the worker of the reported booking
   *  (same rule as report_subject). */
  subject: { id: string; name: string; accountStatus: AccountStatus } | null
  reviewText: string | null
  /** For a BOOKING report: the job description the worker marked as done. */
  bookingText: string | null
}

export async function getReports(status: ReportStatus | 'ALL' = 'OPEN'): Promise<ReportItem[] | null> {
  if (isDemoMode()) return DEMO_REPORTS.filter((r) => status === 'ALL' || r.status === status)
  const supabase = await createClient()
  let req = supabase
    .from('reports')
    .select('report_id, target_type, target_id, reason, status, reporter_id, created_at, resolution')
    .order('created_at', { ascending: status === 'OPEN' })
    .limit(200)
  if (status !== 'ALL') req = req.eq('status', status)
  const { data: reports, error } = await req
  if (error) return null

  const reviewIds = reports.filter((r) => r.target_type === 'REVIEW').map((r) => r.target_id)
  const { data: reviews } = reviewIds.length
    ? await supabase.from('ratings').select('rating_id, booking_id, stars, comment').in('rating_id', reviewIds)
    : { data: [] as { rating_id: string; booking_id: string; stars: number; comment: string }[] }
  const reviewById = new Map((reviews ?? []).map((r) => [r.rating_id, r]))
  // A review's author is the resident of its booking; a reported booking is about its worker.
  const bookingIds = [
    ...(reviews ?? []).map((r) => r.booking_id),
    ...reports.filter((r) => r.target_type === 'BOOKING').map((r) => r.target_id),
  ]
  const { data: bookings } = bookingIds.length
    ? await supabase.from('bookings').select('booking_id, resident_id, worker_id, service_description').in('booking_id', bookingIds)
    : { data: [] as { booking_id: string; resident_id: string; worker_id: string; service_description: string }[] }
  const bookingById = new Map((bookings ?? []).map((b) => [b.booking_id, b]))

  const subjectId = (r: (typeof reports)[number]) => {
    const review = reviewById.get(r.target_id)
    return reportSubjectId(r.target_type, r.target_id, {
      reviewAuthorId: review && bookingById.get(review.booking_id)?.resident_id,
      bookingWorkerId: bookingById.get(r.target_id)?.worker_id,
    })
  }
  const peopleIds = [...new Set(reports.flatMap((r) => [r.reporter_id, subjectId(r)]).filter((x): x is string => !!x))]
  const { data: people } = peopleIds.length
    ? await supabase.from('profiles').select('user_id, full_name, account_status').in('user_id', peopleIds)
    : { data: [] as { user_id: string; full_name: string; account_status: AccountStatus }[] }
  const personById = new Map((people ?? []).map((p) => [p.user_id, p]))

  return reports.map((r) => {
    const sid = subjectId(r)
    const subject = sid ? personById.get(sid) : undefined
    const review = r.target_type === 'REVIEW' ? reviewById.get(r.target_id) : undefined
    return {
      reportId: r.report_id,
      targetType: r.target_type,
      targetId: r.target_id,
      reason: r.reason,
      status: r.status,
      reporterName: personById.get(r.reporter_id)?.full_name ?? 'Unknown',
      createdAt: r.created_at,
      resolution: r.resolution,
      subject: subject ? { id: subject.user_id, name: subject.full_name, accountStatus: subject.account_status } : null,
      reviewText: review ? `${review.stars}★ ${review.comment}` : null,
      bookingText: r.target_type === 'BOOKING' ? (bookingById.get(r.target_id)?.service_description ?? null) : null,
    }
  })
}

// ---------- S8 Manage User Accounts ----------
export type UserRow = {
  userId: string
  fullName: string
  email: string
  purokZone: string
  role: Role
  accountStatus: AccountStatus
  createdAt: string
}

export async function listUsers(search = ''): Promise<UserRow[] | null> {
  if (isDemoMode()) {
    const t = search.trim().toLowerCase()
    return DEMO_USERS.filter((u) => !t || u.fullName.toLowerCase().includes(t) || u.email.includes(t))
  }
  const supabase = await createClient()
  const term = search.trim().slice(0, 60).replace(/[%_,()]/g, '')
  let req = supabase
    .from('profiles')
    .select('user_id, full_name, email, purok_zone, role, account_status, created_at')
    .order('created_at', { ascending: false })
    .limit(300)
  if (term) req = req.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`)
  const { data, error } = await req
  if (error) return null
  return data.map((u) => ({
    userId: u.user_id,
    fullName: u.full_name,
    email: u.email,
    purokZone: u.purok_zone,
    role: u.role,
    accountStatus: u.account_status,
    createdAt: u.created_at,
  }))
}

// ---------- S9 View Audit Log ----------
export type AuditEntry = {
  id: number
  performedAt: string
  actor: string
  action: string
  targetTable: string
  targetId: string | null
  details: Json
}

export const AUDIT_PAGE_SIZE = 200

export async function getAuditLog(): Promise<AuditEntry[] | null> {
  if (isDemoMode()) return DEMO_AUDIT
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('audit_logs')
    .select('log_id, actor_id, action, target_table, target_id, details, performed_at')
    .order('performed_at', { ascending: false })
    .limit(AUDIT_PAGE_SIZE)
  if (error) return null

  const actorIds = [...new Set(data.map((d) => d.actor_id).filter((x): x is string => !!x))]
  const { data: people } = actorIds.length
    ? await supabase.from('profiles').select('user_id, full_name').in('user_id', actorIds)
    : { data: [] as { user_id: string; full_name: string }[] }
  const nameById = new Map((people ?? []).map((p) => [p.user_id, p.full_name]))

  return data.map((d) => ({
    id: d.log_id,
    performedAt: d.performed_at,
    actor: d.actor_id ? (nameById.get(d.actor_id) ?? 'Removed user') : 'System',
    action: d.action,
    targetTable: d.target_table,
    targetId: d.target_id,
    details: d.details,
  }))
}

// ---------- S9 View Analytics Dashboard ----------
export type DashboardStats = {
  residents: number
  workers: number
  verifiedWorkers: number
  pendingVerifications: number
  openReports: number
  suspendedAccounts: number
  bookingsByStatus: Record<string, number>
  workersByTrade: Record<string, number>
  averageRating: number | null
}

export function mapDashboardStats(raw: unknown): DashboardStats | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const n = (k: string) => (typeof r[k] === 'number' ? (r[k] as number) : Number(r[k] ?? 0) || 0)
  const rec = (k: string) =>
    r[k] && typeof r[k] === 'object' ? Object.fromEntries(Object.entries(r[k] as object).map(([a, b]) => [a, Number(b) || 0])) : {}
  return {
    residents: n('residents'),
    workers: n('workers'),
    verifiedWorkers: n('verified_workers'),
    pendingVerifications: n('pending_verifications'),
    openReports: n('open_reports'),
    suspendedAccounts: n('suspended_accounts'),
    bookingsByStatus: rec('bookings_by_status'),
    workersByTrade: rec('workers_by_trade'),
    averageRating: r.average_rating == null ? null : Number(r.average_rating),
  }
}

export async function getDashboardStats(): Promise<DashboardStats | null> {
  if (isDemoMode()) return DEMO_STATS
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('dashboard_stats')
  if (error) return null
  return mapDashboardStats(data)
}
