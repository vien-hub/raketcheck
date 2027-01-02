/* eslint-disable @next/next/no-img-element */
import { notFound } from 'next/navigation'
import { CalendarPlus, CheckCircle2, Images, MessageSquareText, UserRound } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { ReportForm } from '@/components/resident/ReportForm'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { ActionForm, Avatar, Card, CardHeader, EmptyState, Input, Stars, Textarea, VerifiedBadge } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { sendBookingRequest } from '@/lib/data/bookings-actions'
import { getWorkerProfile } from '@/lib/data/directory'
import { TRADE_LABEL } from '@/lib/domain/enums'
import { formatDate, toManilaDateTimeLocal } from '@/lib/utils'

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
      actions={<VerifiedBadge className="h-7 px-3 text-[13px]" />}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <Card>
            <div className="mb-5 flex flex-wrap items-center gap-4">
              <Avatar name={worker.fullName} className="size-14 text-lg" />
              <div className="flex flex-col gap-1">
                <Stars value={worker.reliabilityScore} />
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  {worker.completedJobs} completed jobs
                </span>
              </div>
              <span className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-full border bg-highlight px-3 text-[13px] font-semibold text-highlight-foreground">
                <TradeIcon trade={worker.tradeCategory} className="size-4" />
                {worker.tradeCategory ? TRADE_LABEL[worker.tradeCategory] : 'Trade not set'}
              </span>
            </div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
              About
            </h2>
            {worker.bio && <p className="mt-3 text-sm whitespace-pre-line">{worker.bio}</p>}
            <dl className="mt-5 grid gap-4 rounded-lg border bg-muted p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Services</dt>
                <dd className="mt-1">{worker.subServices.join(', ') || 'Not listed'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Rates</dt>
                <dd className="mt-1 whitespace-pre-line">{worker.serviceRates || 'Ask the worker'}</dd>
              </div>
            </dl>
            <div className="mt-4">
              <ReportForm targetType="PROFILE" targetId={worker.workerId} label="Report this profile" />
            </div>
          </Card>

          {worker.photos.length > 0 && (
            <Card>
              <CardHeader title="Portfolio" icon={Images} />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {worker.photos.map((p) => (
                  <img key={p.photoId} src={p.url} alt="Past work" className="aspect-square w-full rounded-lg object-cover ring-1 ring-border" />
                ))}
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title={`Reviews (${worker.reviews.length})`} icon={MessageSquareText} />
            {worker.reviews.length === 0 ? (
              <EmptyState title="No reviews yet" icon={MessageSquareText}>Reviews appear after completed bookings.</EmptyState>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {worker.reviews.map((r) => (
                  <li key={r.ratingId} className="flex flex-col gap-1.5 py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <Stars value={r.stars} />
                      <span className="text-[13px] text-muted-foreground">{formatDate(r.createdAt)}</span>
                    </div>
                    {r.comment && <p className="text-sm">{r.comment}</p>}
                    <ReportForm targetType="REVIEW" targetId={r.ratingId} label="Report this review" />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-8">
          <CardHeader title="Send a booking request" description="The worker accepts or declines." icon={CalendarPlus} />
          <ActionForm action={sendBookingRequest} hidden={{ workerId: worker.workerId }} submitLabel="Send request" pendingLabel="Sending…">
            <Textarea label="What do you need done?" name="description" required minLength={5} maxLength={1000} />
            <Input
              label="Preferred date and time"
              name="schedule"
              type="datetime-local"
              // Past dates are greyed out in the picker; the server and the database still check (S5).
              min={toManilaDateTimeLocal(new Date())}
              hint="Philippine time"
              required
            />
          </ActionForm>
        </Card>
      </div>
    </DashboardShell>
  )
}
