import { ActionForm, Card, Select, StatusBadge, Stars, Textarea } from '@/components/ui'
import { availableActions, canRate, type Actor, type BookingAction } from '@/lib/domain/booking'
import { rateWorker, updateBooking } from '@/lib/data/bookings-actions'
import type { BookingRow } from '@/lib/data/bookings'
import { formatDateTime } from '@/lib/utils'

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

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{booking.otherPartyName}</p>
          <p className="text-[13px] text-muted">
            {booking.otherPartyPurok} · Preferred {formatDateTime(booking.preferredSchedule)}
          </p>
        </div>
        <div className="flex gap-2">
          {booking.status === 'ACCEPTED' && booking.workerMarkedDone && <StatusBadge status="PENDING" label="Done, awaiting confirmation" />}
          <StatusBadge status={booking.status} />
        </div>
      </div>
      <p className="text-sm whitespace-pre-line">{booking.serviceDescription}</p>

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

      {booking.rating && (
        <div className="rounded-xl bg-neutral-soft px-3 py-2 text-sm">
          <Stars value={booking.rating.stars} /> {booking.rating.comment && <span className="ml-2">{booking.rating.comment}</span>}
        </div>
      )}

      {showRating && (
        <details className="rounded-xl border border-border px-3 py-2">
          <summary className="cursor-pointer text-sm font-semibold">Rate and comment on this worker</summary>
          <ActionForm action={rateWorker} hidden={{ bookingId: booking.bookingId }} submitLabel="Submit rating" className="mt-3">
            <Select
              label="Stars"
              name="stars"
              defaultValue="5"
              options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${'★'.repeat(n)} (${n})` }))}
            />
            <Textarea label="Comment (optional)" name="comment" maxLength={500} />
          </ActionForm>
        </details>
      )}
    </Card>
  )
}
