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
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Reliability score" value={worker.reliabilityScore.toFixed(2)} hint="decides your place in the directory" />
        <StatCard label="Completed jobs" value={worker.completedJobs} />
        <StatCard label="Reviews" value={worker.ratings.length} />
      </div>
      <p className="max-w-[70ch] text-sm text-muted">
        Your score is the average of your stars, counted together with {PRIOR_COUNT} neutral ratings of {PRIOR_MEAN} stars,
        so a few early reviews do not swing it too much. Every completed and rated job moves it toward your true average.
      </p>
      <Card>
        <CardHeader title="Reviews" />
        {worker.ratings.length === 0 ? (
          <EmptyState title="No reviews yet">Residents can rate you after confirming a completed job.</EmptyState>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {worker.ratings.map((r) => (
              <li key={r.ratingId} className="flex flex-col gap-1 py-3">
                <div className="flex items-center justify-between">
                  <Stars value={r.stars} />
                  <span className="text-[13px] text-muted">{formatDate(r.createdAt)}</span>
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
