import Link from 'next/link'
import { CalendarCheck, CheckCircle2, Clock, Search, XCircle } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { BookingCard } from '@/components/bookings/BookingCard'
import { buttonClass, CouldNotLoad, EmptyState, StatCard } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { countByStatus, listBookings } from '@/lib/data/bookings'

export default async function ResidentDashboard() {
  const profile = await requireRole('RESIDENT')
  const bookings = await listBookings('resident', profile.id)
  const counts = bookings ? countByStatus(bookings) : null
  const needsAction = bookings?.filter((b) => b.status === 'ACCEPTED' && b.workerMarkedDone) ?? []

  return (
    <DashboardShell
      profile={profile}
      title={`Hello, ${profile.fullName.split(' ')[0]}`}
      subtitle="Find a Barangay-Verified worker and track your bookings."
      actions={
        <Link href="/resident/directory" className={buttonClass('primary')}>
          <Search aria-hidden="true" />
          Find a worker
        </Link>
      }
    >
      {!counts ? (
        <CouldNotLoad what="your bookings" />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Pending" value={counts.PENDING} hint="waiting for the worker" icon={Clock} tone="warning" />
          <StatCard label="Accepted" value={counts.ACCEPTED} hint="scheduled" icon={CalendarCheck} tone="info" />
          <StatCard label="Completed" value={counts.COMPLETED} icon={CheckCircle2} />
          <StatCard label="Cancelled or declined" value={counts.CANCELLED + counts.DECLINED} icon={XCircle} tone="danger" />
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Needs your confirmation</h2>
        {needsAction.length === 0 ? (
          <EmptyState title="Nothing to confirm" icon={CheckCircle2}>When a worker marks a job as done, it shows here for you to confirm and rate.</EmptyState>
        ) : (
          needsAction.map((b) => <BookingCard key={b.bookingId} booking={b} actor="resident" />)
        )}
      </section>
    </DashboardShell>
  )
}
