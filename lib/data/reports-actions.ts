'use server'

import { revalidatePath } from 'next/cache'
import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth/session'
import { isOneOf, REPORT_TARGETS } from '@/lib/domain/enums'
import { canReportJob } from '@/lib/domain/booking'
import { REPORT_REASONS } from '@/lib/domain/reports'
import { done, fail, type ActionState } from './action-state'
import { friendlyDbError } from './db-errors'

// S7/A7 Report Profile or Review: "Click Report and select a reason" -> saved with status OPEN.
// A5 follow-up: a resident can also report a job the worker marked as done but that is not finished (BOOKING).
export async function fileReport(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await getCurrentProfile()
  if (!profile || profile.role !== 'RESIDENT') return fail('Only residents can file reports.')

  const targetType = String(form.get('targetType') ?? '')
  const targetId = String(form.get('targetId') ?? '')
  const reason = String(form.get('reason') ?? '')
  const details = String(form.get('details') ?? '').trim()
  if (!isOneOf(REPORT_TARGETS, targetType)) return fail('Choose what you are reporting.')
  if (!isOneOf(REPORT_REASONS, reason)) return fail('Choose a reason.')
  if (details.length > 400) return fail('Keep the details under 400 characters.')

  const supabase = await createClient()
  if (targetType === 'BOOKING') {
    // RLS returns the booking only to its own resident (or worker), so a missing row means "not yours".
    const { data: booking } = await supabase
      .from('bookings')
      .select('resident_id, status, worker_marked_done')
      .eq('booking_id', targetId)
      .maybeSingle()
    if (!booking || booking.resident_id !== profile.id) return fail('You can only report your own bookings.')
    if (!canReportJob({ status: booking.status, workerMarkedDone: booking.worker_marked_done })) {
      return fail('You can report a problem only on a job the worker marked as done that you have not confirmed yet.')
    }
  }
  const { error } = await supabase.from('reports').insert({
    reporter_id: profile.id,
    target_type: targetType,
    target_id: targetId,
    reason: details ? `${reason}: ${details}` : reason,
  })
  if (error) return fail(friendlyDbError(error))
  revalidatePath('/resident')
  revalidatePath('/resident/bookings')
  return done('Report sent to the Livelihood Desk. Thank you.')
}
