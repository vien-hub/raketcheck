import Link from 'next/link'
import { CalendarCheck, CheckCircle2, Clock, Search, XCircle } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { BookingCard } from '@/components/bookings/BookingCard'
import {
  Alert,
  Avatar,
  buttonClass,
  Card,
  CouldNotLoad,
  EmptyState,
  StatCard,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { countByStatus, listBookings } from '@/lib/data/bookings'
import { CONFIRMATION_REMINDER_BUSINESS_DAYS, confirmationFollowUp } from '@/lib/domain/booking'
import { formatDateTime } from '@/lib/utils'

// How many of the newest bookings the dashboard lists; My Bookings has them all.
const RECENT = 5

export default async function ResidentDashboard() {
  const profile = await requireRole('RESIDENT')
  const bookings = await listBookings('resident', profile.id)
  const counts = bookings ? countByStatus(bookings) : null
  const needsAction = bookings?.filter((b) => b.status === 'ACCEPTED' && b.workerMarkedDone) ?? []
  // A5 reminder: jobs left unconfirmed and unreported for 3 business days. A reminder only; nothing changes by itself.
  const overdue = needsAction.filter(
    (b) =>
      confirmationFollowUp({
        status: b.status,
        workerMarkedDone: b.workerMarkedDone,
        workerMarkedDoneAt: b.workerMarkedDoneAt ? new Date(b.workerMarkedDoneAt) : null,
        reported: b.reported,
      }).kind === 'reminder',
  ).length

  return (
    <DashboardShell
      profile={profile}
      title={`Welcome back, ${profile.fullName.split(' ')[0]}`}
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Pending" value={counts.PENDING} hint="Waiting for the worker" icon={Clock} tone="warning" />
          <StatCard label="Accepted" value={counts.ACCEPTED} hint="Scheduled jobs" icon={CalendarCheck} tone="info" />
          <StatCard label="Completed" value={counts.COMPLETED} hint="Confirmed by you" icon={CheckCircle2} />
          <StatCard label="Cancelled / Declined" value={counts.CANCELLED + counts.DECLINED} hint="Did not push through" icon={XCircle} tone="danger" />
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Needs your confirmation</h2>
        {overdue > 0 && (
          <Alert tone="warning" role="status" title={overdue === 1 ? '1 job is waiting for you' : `${overdue} jobs are waiting for you`}>
            {overdue === 1 ? 'A worker' : 'Workers'} marked {overdue === 1 ? 'a job' : 'jobs'} as done more than{' '}
            {CONFIRMATION_REMINDER_BUSINESS_DAYS} business days ago. Confirm each one, or report a problem if it is not
            finished.
          </Alert>
        )}
        {needsAction.length === 0 ? (
          <EmptyState title="Nothing to confirm" icon={CheckCircle2}>When a worker marks a job as done, it shows here for you to confirm and rate.</EmptyState>
        ) : (
          needsAction.map((b) => <BookingCard key={b.bookingId} booking={b} actor="resident" />)
        )}
      </section>

      {bookings && bookings.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Recent bookings</h2>
            <Link href="/resident/bookings" className="rounded-sm text-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
              View all
            </Link>
          </div>
          <Card className="overflow-hidden p-0 sm:p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker</TableHead>
                  <TableHead>Job</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.slice(0, RECENT).map((b) => (
                  <TableRow key={b.bookingId}>
                    <TableCell>
                      <span className="flex items-center gap-3 font-medium">
                        <Avatar name={b.otherPartyName} className="size-8 text-xs" />
                        {b.otherPartyName}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[28ch] align-middle">
                      <span className="line-clamp-1">{b.serviceDescription}</span>
                    </TableCell>
                    <TableCell className="align-middle whitespace-nowrap text-muted-foreground">{formatDateTime(b.preferredSchedule)}</TableCell>
                    <TableCell className="align-middle">
                      <StatusBadge status={b.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </section>
      )}
    </DashboardShell>
  )
}
