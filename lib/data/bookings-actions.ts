'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth/session'
import { applyBookingAction, canRate, isFutureSchedule, type BookingAction } from '@/lib/domain/booking'
import { isValidStars, MAX_COMMENT_LENGTH } from '@/lib/domain/rating'
import { parseManilaDateTime } from '@/lib/utils'
import { done, fail, type ActionState } from './action-state'
import { friendlyDbError } from './db-errors'

// S5 Send Booking Request (resident).
export async function sendBookingRequest(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await getCurrentProfile()
  if (!profile || profile.role !== 'RESIDENT') return fail('Only residents can send booking requests.')

  const workerId = String(form.get('workerId') ?? '')
  const description = String(form.get('description') ?? '').trim()
  const scheduleRaw = String(form.get('schedule') ?? '')
  const schedule = parseManilaDateTime(scheduleRaw)

  if (description.length < 5 || description.length > 1000) return fail('Describe the job in 5 to 1000 characters.')
  if (!scheduleRaw || Number.isNaN(schedule.getTime())) return fail('Choose a preferred date and time.')
  if (!isFutureSchedule(schedule)) return fail('Choose a date and time in the future.')

  const supabase = await createClient()
  const { error } = await supabase.from('bookings').insert({
    resident_id: profile.id,
    worker_id: workerId,
    service_description: description,
    preferred_schedule: schedule.toISOString(),
  })
  if (error) return fail(friendlyDbError(error))

  revalidatePath('/resident/bookings')
  return done('Booking request sent. You will see the worker’s answer in My Bookings.')
}

// S5/S6/A6: accept, decline, cancel, mark as done, confirm completion. One action for all, checked by the
// same rules as the database trigger so the user gets a clear message first.
export async function updateBooking(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await getCurrentProfile()
  if (!profile) return fail('Sign in again.')
  const actor = profile.role === 'RESIDENT' ? 'resident' : profile.role === 'SKILLED_WORKER' ? 'worker' : null
  if (!actor) return fail('Only residents and workers can change bookings.')

  const bookingId = String(form.get('bookingId') ?? '')
  const action = String(form.get('action') ?? '') as BookingAction

  const supabase = await createClient()
  const { data: booking } = await supabase
    .from('bookings')
    .select('status, worker_marked_done, resident_id, worker_id')
    .eq('booking_id', bookingId)
    .maybeSingle()
  if (!booking) return fail('Booking not found.')
  const mine = actor === 'resident' ? booking.resident_id === profile.id : booking.worker_id === profile.id
  if (!mine) return fail('Booking not found.')

  const t = applyBookingAction({ status: booking.status, workerMarkedDone: booking.worker_marked_done }, action, actor)
  if (!t.ok) return fail(t.reason)

  const { error } = await supabase
    .from('bookings')
    .update({ status: t.next.status, worker_marked_done: t.next.workerMarkedDone })
    .eq('booking_id', bookingId)
  if (error) return fail(friendlyDbError(error))

  revalidatePath(actor === 'resident' ? '/resident/bookings' : '/worker/bookings')
  const messages: Record<BookingAction, string> = {
    accept: 'Booking accepted.',
    decline: 'Booking declined.',
    cancel: 'Booking cancelled.',
    markDone: 'Marked as done. Waiting for the resident to confirm.',
    confirmCompletion: 'Job confirmed as completed. You can now rate the worker.',
  }
  return done(messages[action])
}

// S6/A5 Rate Worker (Rating.stars 1..5 and a comment).
export async function rateWorker(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await getCurrentProfile()
  if (!profile || profile.role !== 'RESIDENT') return fail('Only residents can rate workers.')

  const bookingId = String(form.get('bookingId') ?? '')
  const stars = Number(form.get('stars'))
  const comment = String(form.get('comment') ?? '').trim()
  if (!isValidStars(stars)) return fail('Choose 1 to 5 stars.')
  if (comment.length > MAX_COMMENT_LENGTH) return fail(`Keep the comment under ${MAX_COMMENT_LENGTH} characters.`)

  const supabase = await createClient()
  const [{ data: booking }, { data: existing }] = await Promise.all([
    supabase.from('bookings').select('status, resident_id').eq('booking_id', bookingId).maybeSingle(),
    supabase.from('ratings').select('rating_id').eq('booking_id', bookingId).maybeSingle(),
  ])
  if (!booking || !canRate({ status: booking.status, isOwner: booking.resident_id === profile.id, alreadyRated: !!existing })) {
    return fail('This booking cannot be rated.')
  }

  const { error } = await supabase.from('ratings').insert({ booking_id: bookingId, stars, comment })
  if (error) return fail(friendlyDbError(error))

  revalidatePath('/resident/bookings')
  return done('Thank you. Your rating was saved.')
}
