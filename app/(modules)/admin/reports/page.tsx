import Link from 'next/link'
import DashboardShell from '@/components/layout/DashboardShell'
import { ActionForm, Card, CouldNotLoad, EmptyState, Input, StatusBadge } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { resolveReport } from '@/lib/data/admin-actions'
import { getReports } from '@/lib/data/admin'
import { humanize, isOneOf, REPORT_STATUSES } from '@/lib/domain/enums'
import { cn, formatDateTime } from '@/lib/utils'

// S7/A7 Review Reports; Suspend Account <<extend>> [violation confirmed], otherwise Dismiss.
export default async function ReportsPage({ searchParams }: PageProps<'/admin/reports'>) {
  const profile = await requireRole('ADMINISTRATOR')
  const { status: raw } = await searchParams
  const status = isOneOf([...REPORT_STATUSES, 'ALL'] as const, raw) ? raw : 'OPEN'
  const reports = await getReports(status)

  return (
    <DashboardShell profile={profile} title="Reports" subtitle="Reports about worker profiles and reviews.">
      <nav aria-label="Filter" className="flex flex-wrap gap-2">
        {(['OPEN', 'RESOLVED', 'DISMISSED', 'ALL'] as const).map((s) => (
          <Link
            key={s}
            href={`/admin/reports?status=${s}`}
            aria-current={s === status ? 'page' : undefined}
            className={cn('rounded-full px-3 py-1.5 text-sm', s === status ? 'bg-primary text-primary-foreground' : 'bg-neutral-soft text-muted')}
          >
            {humanize(s)}
          </Link>
        ))}
      </nav>
      {!reports ? (
        <CouldNotLoad what="the reports" />
      ) : reports.length === 0 ? (
        <EmptyState title="No reports here" />
      ) : (
        reports.map((r) => (
          <Card key={r.reportId} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">
                  {r.targetType === 'PROFILE' ? 'Profile' : 'Review'} of {r.subject?.name ?? 'unknown worker'}
                  {r.subject && r.subject.accountStatus !== 'ACTIVE' && (
                    <StatusBadge status={r.subject.accountStatus} className="ml-2" />
                  )}
                </p>
                <p className="text-[13px] text-muted">
                  By {r.reporterName} · {formatDateTime(r.createdAt)}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <p className="text-sm">{r.reason}</p>
            {r.reviewText && <p className="rounded-xl bg-neutral-soft px-3 py-2 text-sm">Reported review: {r.reviewText}</p>}
            {r.resolution && <p className="text-[13px] text-muted">Resolution: {r.resolution}</p>}
            {r.status === 'OPEN' && (
              <div className="grid gap-4 md:grid-cols-2">
                <ActionForm action={resolveReport} hidden={{ reportId: r.reportId, decision: 'dismiss' }} submitLabel="Dismiss" submitVariant="outline">
                  <Input label="Note (optional)" name="note" maxLength={500} />
                </ActionForm>
                <ActionForm
                  action={resolveReport}
                  hidden={{ reportId: r.reportId, decision: 'suspend' }}
                  submitLabel="Confirm violation and suspend"
                  submitVariant="danger"
                >
                  <Input label="Finding" name="note" maxLength={500} />
                </ActionForm>
              </div>
            )}
          </Card>
        ))
      )}
    </DashboardShell>
  )
}
