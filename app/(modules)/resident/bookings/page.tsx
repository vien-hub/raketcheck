import Link from 'next/link'
import { CalendarX, Search } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { BookingCard } from '@/components/bookings/BookingCard'
import { buttonClass, CouldNotLoad, EmptyState } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { listBookings } from '@/lib/data/bookings'

// UC1 Track My Bookings, Cancel Booking (A6), Confirm Job Completion and Rate and Comment on Worker (S6/A5).
export default async function ResidentBookingsPage() {
  const profile = await requireRole('RESIDENT')
  const bookings = await listBookings('resident', profile.id)

  return (
    <DashboardShell profile={profile} title="My Bookings" subtitle="Cancel a pending or accepted booking, confirm finished jobs and rate workers.">
      {!bookings ? (
        <CouldNotLoad what="your bookings" />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          icon={CalendarX}
          action={
            <Link href="/resident/directory" className={buttonClass('primary')}>
              <Search aria-hidden="true" />
              Find a worker
            </Link>
          }
        >
          Find a worker in the directory and send a booking request.
        </EmptyState>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {bookings.map((b) => (
            <BookingCard key={b.bookingId} booking={b} actor="resident" />
          ))}
        </div>
      )}
    </DashboardShell>
  )
}
