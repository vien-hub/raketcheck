import { createClient } from '@/lib/supabase/server'
import type { BookingStatus } from '@/lib/domain/enums'
import { isDemoMode } from '@/lib/demo/mode'
import { DEMO_RESIDENT_BOOKINGS, DEMO_WORKER_BOOKINGS } from '@/lib/demo/data'

// Reads for "Track My Bookings" (resident) and "View Incoming Booking Requests" (worker). RLS returns only the
// caller's own bookings. Import from Server Components only.

export type BookingRow = {
  bookingId: string
  otherPartyName: string
  otherPartyPurok: string
  otherPartyId: string
  serviceDescription: string
  preferredSchedule: string
  status: BookingStatus
  workerMarkedDone: boolean
  /** When the worker marked the job as done; drives the A5 confirmation reminder. */
  workerMarkedDoneAt: string | null
  /** The resident has an open or handled BOOKING report on this job (A5 follow-up). */
  reported: boolean
  createdAt: string
  rating: { stars: number; comment: string } | null
}

const COLUMNS =
  'booking_id, resident_id, worker_id, service_description, preferred_schedule, status, worker_marked_done, worker_marked_done_at, created_at'

export async function listBookings(side: 'resident' | 'worker', userId: string): Promise<BookingRow[] | null> {
  if (isDemoMode()) return side === 'resident' ? DEMO_RESIDENT_BOOKINGS : DEMO_WORKER_BOOKINGS
  const supabase = await createClient()
  const { data: bookings, error } = await supabase
    .from('bookings')
    .select(COLUMNS)
    .eq(side === 'resident' ? 'resident_id' : 'worker_id', userId)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) return null

  const otherIds = [...new Set(bookings.map((b) => (side === 'resident' ? b.worker_id : b.resident_id)))]
  const ids = bookings.map((b) => b.booking_id)
  const [{ data: people }, { data: ratings }, { data: reports }] = await Promise.all([
    otherIds.length
      ? supabase.from('profiles').select('user_id, full_name, purok_zone').in('user_id', otherIds)
      : Promise.resolve({ data: [] as { user_id: string; full_name: string; purok_zone: string }[] }),
    ids.length
      ? supabase.from('ratings').select('booking_id, stars, comment').in('booking_id', ids)
      : Promise.resolve({ data: [] as { booking_id: string; stars: number; comment: string }[] }),
    // RLS shows a resident only their own reports, so a worker always gets none here.
    side === 'resident' && ids.length
      ? supabase.from('reports').select('target_id').eq('target_type', 'BOOKING').in('target_id', ids)
      : Promise.resolve({ data: [] as { target_id: string }[] }),
  ])
  const reportedIds = new Set((reports ?? []).map((r) => r.target_id))
  const personById = new Map((people ?? []).map((p) => [p.user_id, p]))
  const ratingByBooking = new Map((ratings ?? []).map((r) => [r.booking_id, r]))

  return bookings.map((b) => {
    const otherId = side === 'resident' ? b.worker_id : b.resident_id
    const other = personById.get(otherId)
    const rating = ratingByBooking.get(b.booking_id)
    return {
      bookingId: b.booking_id,
      otherPartyId: otherId,
      otherPartyName: other?.full_name ?? 'Unknown',
      otherPartyPurok: other?.purok_zone ?? '',
      serviceDescription: b.service_description,
      preferredSchedule: b.preferred_schedule,
      status: b.status,
      workerMarkedDone: b.worker_marked_done,
      workerMarkedDoneAt: b.worker_marked_done_at,
      reported: reportedIds.has(b.booking_id),
      createdAt: b.created_at,
      rating: rating ? { stars: rating.stars, comment: rating.comment } : null,
    }
  })
}

export function countByStatus(rows: BookingRow[]): Record<BookingStatus, number> {
  const counts: Record<BookingStatus, number> = { PENDING: 0, ACCEPTED: 0, DECLINED: 0, CANCELLED: 0, COMPLETED: 0 }
  for (const r of rows) counts[r.status]++
  return counts
}
