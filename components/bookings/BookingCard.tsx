import { CalendarClock, MapPin, Star } from 'lucide-react'
import { ActionForm, Alert, Avatar, Card, Select, StatusBadge, Stars, Textarea } from '@/components/ui'
import { ReportForm } from '@/components/resident/ReportForm'
import {
  availableActions,
  canRate,
  CONFIRMATION_REMINDER_BUSINESS_DAYS,
  confirmationFollowUp,
  type Actor,
  type BookingAction,
} from '@/lib/domain/booking'
import { rateWorker, updateBooking } from '@/lib/data/bookings-actions'
import type { BookingRow } from '@/lib/data/bookings'
import { formatDate, formatDateTime } from '@/lib/utils'

const BUTTON: Record<BookingAction, { label: string; variant: 'primary' | 'outline' | 'danger' }> = {
  accept: { label: 'Accept', variant: 'primary' },
  decline: { label: 'Decline', variant: 'danger' },
  markDone: { label: 'Mark job as done', variant: 'primary' },
  confirmCompletion: { label: 'Confirm job completed', variant: 'primary' },
  cancel: { label: 'Cancel booking', variant: 'danger' },
}

// One booking with the buttons its current state allows for this side (lib/domain/booking.ts).
export function BookingCard({ booking, actor }: { booking: BookingRow; actor: Actor }) {
  const actions = availableActions({ status: booking.status, workerMarkedDone: booking.workerMarkedDone }, actor)
  const showRating = actor === 'resident' && canRate({ status: booking.status, isOwner: true, alreadyRated: !!booking.rating })
  // A5 follow-up: the resident confirms or reports; after 3 business days without either, they are reminded.
  const followUp =
    actor === 'resident'
      ? confirmationFollowUp({
          status: booking.status,
          workerMarkedDone: booking.workerMarkedDone,
          workerMarkedDoneAt: booking.workerMarkedDoneAt ? new Date(booking.workerMarkedDoneAt) : null,
          reported: booking.reported,
        })
      : ({ kind: 'none' } as const)

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-3">
          <Avatar name={booking.otherPartyName} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{booking.otherPartyName}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {booking.otherPartyPurok}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="size-3.5" aria-hidden="true" />
                {formatDateTime(booking.preferredSchedule)}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {booking.status === 'ACCEPTED' && booking.workerMarkedDone && <StatusBadge status="PENDING" label="Done, awaiting confirmation" />}
          <StatusBadge status={booking.status} />
        </div>
      </div>
      <p className="rounded-lg border bg-muted px-3.5 py-3 text-sm whitespace-pre-line">{booking.serviceDescription}</p>

      {followUp.kind === 'waiting' && (
        <Alert tone="info" role="status">
          The worker marked this job as done. Confirm it once you have checked the work, or report a problem if it is
          not finished.
        </Alert>
      )}
      {followUp.kind === 'reminder' && (
        <Alert tone="warning" role="status" title="Reminder: this job is waiting for you">
          The worker marked it as done more than {CONFIRMATION_REMINDER_BUSINESS_DAYS} business days ago (since{' '}
          {formatDate(followUp.since)}). Confirm the completion, or report a problem if the job is not finished.
        </Alert>
      )}
      {followUp.kind === 'reported' && (
        <Alert tone="info" role="status">
          You reported a problem with this job. The Livelihood Desk will follow up. You can still confirm it once the
          work is finished.
        </Alert>
      )}

      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {actions.map((a) => (
            <ActionForm
              key={a}
              inline
              action={updateBooking}
              hidden={{ bookingId: booking.bookingId, action: a }}
              submitLabel={BUTTON[a].label}
              submitVariant={BUTTON[a].variant}
              pendingLabel="Updating…"
            />
          ))}
        </div>
      )}

      {(followUp.kind === 'waiting' || followUp.kind === 'reminder') && (
        <ReportForm
          targetType="BOOKING"
          targetId={booking.bookingId}
          label="Report a problem with this job"
          defaultReason="Marked as done but the job is not finished"
        />
      )}

      {booking.rating && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm">
          <Stars value={booking.rating.stars} /> {booking.rating.comment && <span className="ml-2">{booking.rating.comment}</span>}
        </div>
      )}

      {showRating && (
        <details className="group rounded-lg border px-3.5 py-2.5 open:pb-4">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-foreground">
            <Star className="size-4" aria-hidden="true" />
            Rate and comment on this worker
          </summary>
          <ActionForm action={rateWorker} hidden={{ bookingId: booking.bookingId }} submitLabel="Submit rating" className="mt-3">
            <Select
              id={`stars-${booking.bookingId}`}
              label="Stars"
              name="stars"
              defaultValue="5"
              options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${'★'.repeat(n)} (${n})` }))}
            />
            <Textarea id={`comment-${booking.bookingId}`} label="Comment (optional)" name="comment" maxLength={500} />
          </ActionForm>
        </details>
      )}
    </Card>
  )
}
