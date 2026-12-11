import { Inbox } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { BookingCard } from '@/components/bookings/BookingCard'
import { CouldNotLoad, EmptyState } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { listBookings } from '@/lib/data/bookings'

// UC1 View Incoming Booking Requests, Accept or Decline Booking (S5), Mark Job as Done (S6).
export default async function WorkerBookingsPage() {
  const profile = await requireRole('SKILLED_WORKER')
  const bookings = await listBookings('worker', profile.id)

  return (
    <DashboardShell profile={profile} title="Booking Requests" subtitle="Accept or decline new requests and mark finished jobs as done.">
      {!bookings ? (
        <CouldNotLoad what="your bookings" />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" icon={Inbox}>Once you are Barangay-Verified, residents can find you and send requests.</EmptyState>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {bookings.map((b) => (
            <BookingCard key={b.bookingId} booking={b} actor="worker" />
          ))}
        </div>
      )}
    </DashboardShell>
  )
}
