import { CheckCircle2, Inbox, MessageSquareText, Star } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { BookingCard } from '@/components/bookings/BookingCard'
import { VerificationBanner } from '@/components/worker/VerificationBanner'
import { CouldNotLoad, EmptyState, StatCard } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { listBookings } from '@/lib/data/bookings'
import { getMyWorker } from '@/lib/data/worker'

export default async function WorkerDashboard() {
  const profile = await requireRole('SKILLED_WORKER')
  const [worker, bookings] = await Promise.all([getMyWorker(profile.id), listBookings('worker', profile.id)])
  if (!worker) return <CouldNotLoad what="your worker profile" />
  const pending = bookings?.filter((b) => b.status === 'PENDING') ?? []

  return (
    <DashboardShell profile={profile} title={`Welcome back, ${profile.fullName.split(' ')[0]}`} subtitle="Your requests, verification and score at a glance.">
      <VerificationBanner worker={worker} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Reliability score" value={worker.reliabilityScore.toFixed(2)} hint="Out of 5" icon={Star} tone="highlight" />
        <StatCard label="Completed jobs" value={worker.completedJobs} icon={CheckCircle2} />
        <StatCard label="New requests" value={pending.length} icon={Inbox} tone="warning" />
        <StatCard label="Reviews" value={worker.ratings.length} icon={MessageSquareText} tone="info" />
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">New booking requests</h2>
        {!bookings ? (
          <CouldNotLoad what="your booking requests" />
        ) : pending.length === 0 ? (
          <EmptyState title="No new requests" icon={Inbox}>Requests from residents show here for you to accept or decline.</EmptyState>
        ) : (
          pending.map((b) => <BookingCard key={b.bookingId} booking={b} actor="worker" />)
        )}
      </section>
    </DashboardShell>
  )
}
