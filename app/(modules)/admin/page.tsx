import Link from 'next/link'
import { BadgeCheck, CalendarCheck, Flag, Hourglass, Home, ShieldCheck, Star, Wrench } from 'lucide-react'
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
          <ShieldCheck aria-hidden="true" />
          Review queue
        </Link>
      }
    >
      {!stats ? (
        <CouldNotLoad what="the analytics" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Residents" value={stats.residents} icon={Home} tone="info" />
            <StatCard label="Skilled workers" value={stats.workers} icon={Wrench} />
            <StatCard label="Barangay-Verified" value={stats.verifiedWorkers} icon={BadgeCheck} />
            <StatCard label="Awaiting review" value={stats.pendingVerifications} icon={Hourglass} tone="warning" />
            <StatCard label="Open reports" value={stats.openReports} icon={Flag} tone="danger" />
            <StatCard label="Average rating" value={stats.averageRating?.toFixed(2) ?? '-'} icon={Star} tone="highlight" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Bookings by status" icon={CalendarCheck} />
              <BarList items={BOOKING_STATUSES.map((s) => ({ label: humanize(s), value: stats.bookingsByStatus[s] ?? 0 }))} />
            </Card>
            <Card>
              <CardHeader title="Verified workers by trade" icon={Wrench} />
              <BarList items={TRADE_CATEGORIES.map((t) => ({ label: TRADE_LABEL[t], value: stats.workersByTrade[t] ?? 0 }))} />
            </Card>
          </div>
        </>
      )}
    </DashboardShell>
  )
}
