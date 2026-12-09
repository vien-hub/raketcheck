import Link from 'next/link'
import DashboardShell from '@/components/layout/DashboardShell'
import { BarList } from '@/components/admin/BarList'
import { buttonClass, Card, CardHeader, CouldNotLoad, StatCard } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { getDashboardStats } from '@/lib/data/admin'
import { BOOKING_STATUSES, humanize, TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

// S9 View Analytics Dashboard (Administrator.viewDashboard() : DashboardStats).
export default async function AdminDashboard() {
  const profile = await requireRole('ADMINISTRATOR')
  const stats = await getDashboardStats()

  return (
    <DashboardShell
      profile={profile}
      title="Analytics"
      subtitle="Livelihood Desk overview"
      actions={
        <Link href="/admin/verification" className={buttonClass('primary')}>
          Review queue
        </Link>
      }
    >
      {!stats ? (
        <CouldNotLoad what="the analytics" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Residents" value={stats.residents} />
            <StatCard label="Skilled workers" value={stats.workers} />
            <StatCard label="Barangay-Verified" value={stats.verifiedWorkers} />
            <StatCard label="Awaiting review" value={stats.pendingVerifications} />
            <StatCard label="Open reports" value={stats.openReports} />
            <StatCard label="Average rating" value={stats.averageRating?.toFixed(2) ?? '-'} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Bookings by status" />
              <BarList items={BOOKING_STATUSES.map((s) => ({ label: humanize(s), value: stats.bookingsByStatus[s] ?? 0 }))} />
            </Card>
            <Card>
              <CardHeader title="Verified workers by trade" />
              <BarList items={TRADE_CATEGORIES.map((t) => ({ label: TRADE_LABEL[t], value: stats.workersByTrade[t] ?? 0 }))} />
            </Card>
          </div>
        </>
      )}
    </DashboardShell>
  )
}
