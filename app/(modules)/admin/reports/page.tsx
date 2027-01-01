import Link from 'next/link'
import { ClipboardList, Flag, Quote } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { ActionForm, Card, CouldNotLoad, EmptyState, Input, StatusBadge } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { resolveReport } from '@/lib/data/admin-actions'
import { getReports } from '@/lib/data/admin'
import { humanize, isOneOf, REPORT_STATUSES, type ReportTarget } from '@/lib/domain/enums'
import { cn, formatDateTime } from '@/lib/utils'

// S7/A7 Review Reports; Suspend Account <<extend>> [violation confirmed], otherwise Dismiss.
// BOOKING reports come from A5: a resident says a job the worker marked as done is not finished.
const SUBJECT_LABEL: Record<ReportTarget, string> = { PROFILE: 'Profile of', REVIEW: 'Review by', BOOKING: 'Unfinished job by' }

export default async function ReportsPage({ searchParams }: PageProps<'/admin/reports'>) {
  const profile = await requireRole('ADMINISTRATOR')
  const { status: raw } = await searchParams
  const status = isOneOf([...REPORT_STATUSES, 'ALL'] as const, raw) ? raw : 'OPEN'
  const reports = await getReports(status)

  return (
    <DashboardShell profile={profile} title="Reports" subtitle="Reports about worker profiles and reviews.">
      <nav aria-label="Filter" className="inline-flex w-fit flex-wrap gap-1 rounded-lg border bg-card p-1">
        {(['OPEN', 'RESOLVED', 'DISMISSED', 'ALL'] as const).map((s) => (
          <Link
            key={s}
            href={`/admin/reports?status=${s}`}
            aria-current={s === status ? 'page' : undefined}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
              s === status ? 'bg-brand font-semibold text-brand-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            {humanize(s)}
          </Link>
        ))}
      </nav>
      {!reports ? (
        <CouldNotLoad what="the reports" />
      ) : reports.length === 0 ? (
        <EmptyState title="No reports here" icon={Flag} />
      ) : (
        reports.map((r) => (
          <Card key={r.reportId} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">
                  {SUBJECT_LABEL[r.targetType]} {r.subject?.name ?? 'unknown user'}
                  {r.subject && r.subject.accountStatus !== 'ACTIVE' && (
                    <StatusBadge status={r.subject.accountStatus} className="ml-2" />
                  )}
                </p>
                <p className="text-[13px] text-muted-foreground">
                  By {r.reporterName} · {formatDateTime(r.createdAt)}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <p className="text-sm">{r.reason}</p>
            {r.reviewText && (
              <blockquote className="flex gap-2 rounded-lg border bg-muted px-3.5 py-2.5 text-sm">
                <Quote className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{r.reviewText}</span>
              </blockquote>
            )}
            {r.bookingText && (
              <div className="flex gap-2 rounded-lg border bg-muted/60 px-3.5 py-2.5 text-sm">
                <ClipboardList className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>
                  <span className="font-medium">Job marked as done: </span>
                  {r.bookingText}
                </span>
              </div>
            )}
            {r.resolution && <p className="text-[13px] text-muted-foreground">Resolution: {r.resolution}</p>}
            {r.status === 'OPEN' && (
              <div className="grid gap-4 border-t pt-4 md:grid-cols-2">
                <ActionForm action={resolveReport} hidden={{ reportId: r.reportId, decision: 'dismiss' }} submitLabel="Dismiss" submitVariant="outline">
                  <Input id={`note-${r.reportId}`} label="Note (optional)" name="note" maxLength={500} />
                </ActionForm>
                <ActionForm
                  action={resolveReport}
                  hidden={{ reportId: r.reportId, decision: 'suspend' }}
                  submitLabel="Confirm violation and suspend"
                  submitVariant="danger"
                >
                  <Input id={`finding-${r.reportId}`} label="Finding" name="note" maxLength={500} />
                </ActionForm>
              </div>
            )}
          </Card>
        ))
      )}
    </DashboardShell>
  )
}
