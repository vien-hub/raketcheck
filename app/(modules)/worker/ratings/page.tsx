import { CheckCircle2, Info, MessageSquareText, Star } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { Card, CardHeader, CouldNotLoad, EmptyState, StatCard, Stars } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { getMyWorker } from '@/lib/data/worker'
import { PRIOR_COUNT, PRIOR_MEAN } from '@/lib/domain/rating'
import { formatDate } from '@/lib/utils'

// UC1 View Ratings and Score.
export default async function WorkerRatingsPage() {
  const profile = await requireRole('SKILLED_WORKER')
  const worker = await getMyWorker(profile.id)
  if (!worker) return <CouldNotLoad what="your ratings" />

  return (
    <DashboardShell profile={profile} title="Ratings and Score">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Reliability score" value={worker.reliabilityScore.toFixed(2)} hint="Decides your place in the directory" icon={Star} tone="highlight" />
        <StatCard label="Completed jobs" value={worker.completedJobs} icon={CheckCircle2} />
        <StatCard label="Reviews" value={worker.ratings.length} icon={MessageSquareText} tone="info" />
      </div>
      <p className="flex max-w-[75ch] gap-2 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
        Your score is the average of your stars, counted together with {PRIOR_COUNT} neutral ratings of {PRIOR_MEAN} stars,
        so a few early reviews do not swing it too much. Every completed and rated job moves it toward your true average.</span>
      </p>
      <Card>
        <CardHeader title="Reviews" icon={MessageSquareText} />
        {worker.ratings.length === 0 ? (
          <EmptyState title="No reviews yet" icon={Star}>Residents can rate you after confirming a completed job.</EmptyState>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {worker.ratings.map((r) => (
              <li key={r.ratingId} className="flex flex-col gap-1.5 py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <Stars value={r.stars} />
                  <span className="text-[13px] text-muted-foreground">{formatDate(r.createdAt)}</span>
                </div>
                {r.comment && <p className="text-sm">{r.comment}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </DashboardShell>
  )
}
