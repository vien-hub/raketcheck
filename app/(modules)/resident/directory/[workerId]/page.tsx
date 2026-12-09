/* eslint-disable @next/next/no-img-element */
import { notFound } from 'next/navigation'
import DashboardShell from '@/components/layout/DashboardShell'
import { ReportForm } from '@/components/resident/ReportForm'
import { ActionForm, Badge, Card, CardHeader, EmptyState, Input, Stars, Textarea } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { sendBookingRequest } from '@/lib/data/bookings-actions'
import { getWorkerProfile } from '@/lib/data/directory'
import { TRADE_LABEL } from '@/lib/domain/enums'
import { formatDate } from '@/lib/utils'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// S4 View Worker Profile, S5 Send Booking Request (<<include>> View Worker Profile), S7 Report Profile or Review.
export default async function WorkerProfilePage({ params }: PageProps<'/resident/directory/[workerId]'>) {
  const profile = await requireRole('RESIDENT')
  const { workerId } = await params
  if (!UUID.test(workerId)) notFound()
  const worker = await getWorkerProfile(workerId)
  if (!worker) notFound()

  return (
    <DashboardShell
      profile={profile}
      title={worker.fullName}
      subtitle={`${worker.tradeCategory ? TRADE_LABEL[worker.tradeCategory] : 'Trade not set'} · ${worker.purokZone}`}
      actions={<Badge tone="success">Barangay-Verified</Badge>}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="About" />
            <div className="flex flex-wrap items-center gap-4">
              <Stars value={worker.reliabilityScore} />
              <span className="text-sm text-muted">{worker.completedJobs} completed jobs</span>
            </div>
            {worker.bio && <p className="mt-3 text-sm whitespace-pre-line">{worker.bio}</p>}
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Services</dt>
                <dd>{worker.subServices.join(', ') || 'Not listed'}</dd>
              </div>
              <div>
                <dt className="text-muted">Rates</dt>
                <dd className="whitespace-pre-line">{worker.serviceRates || 'Ask the worker'}</dd>
              </div>
            </dl>
            <div className="mt-4">
              <ReportForm targetType="PROFILE" targetId={worker.workerId} label="Report this profile" />
            </div>
          </Card>

          {worker.photos.length > 0 && (
            <Card>
              <CardHeader title="Portfolio" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {worker.photos.map((p) => (
                  <img key={p.photoId} src={p.url} alt="Past work" className="aspect-square w-full rounded-xl object-cover" />
                ))}
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title={`Reviews (${worker.reviews.length})`} />
            {worker.reviews.length === 0 ? (
              <EmptyState title="No reviews yet">Reviews appear after completed bookings.</EmptyState>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {worker.reviews.map((r) => (
                  <li key={r.ratingId} className="flex flex-col gap-1 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <Stars value={r.stars} />
                      <span className="text-[13px] text-muted">{formatDate(r.createdAt)}</span>
                    </div>
                    {r.comment && <p className="text-sm">{r.comment}</p>}
                    <ReportForm targetType="REVIEW" targetId={r.ratingId} label="Report this review" />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-10">
          <CardHeader title="Send a booking request" />
          <ActionForm action={sendBookingRequest} hidden={{ workerId: worker.workerId }} submitLabel="Send request" pendingLabel="Sending…">
            <Textarea label="What do you need done?" name="description" required minLength={5} maxLength={1000} />
            <Input label="Preferred date and time" name="schedule" type="datetime-local" required />
          </ActionForm>
        </Card>
      </div>
    </DashboardShell>
  )
}
