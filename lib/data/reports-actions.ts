'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth/session'
import { isOneOf, REPORT_TARGETS } from '@/lib/domain/enums'
import { REPORT_REASONS } from '@/lib/domain/reports'
import { done, fail, type ActionState } from './action-state'
import { friendlyDbError } from './db-errors'

// S7/A7 Report Profile or Review: "Click Report and select a reason" -> saved with status OPEN.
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
  const { error } = await supabase.from('reports').insert({
    reporter_id: profile.id,
    target_type: targetType,
    target_id: targetId,
    reason: details ? `${reason}: ${details}` : reason,
  })
  if (error) return fail(friendlyDbError(error))
  return done('Report sent to the Livelihood Desk. Thank you.')
}
