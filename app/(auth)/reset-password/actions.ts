'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { done, fail, type ActionState } from '@/lib/data/action-state'

// UserAccount.resetPassword(email). Always answers the same way, so it does not reveal which emails exist.
export async function requestPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.')
  const origin = (await headers()).get('origin') ?? process.env.SITE_URL ?? ''
  const supabase = await createClient()
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/confirm?next=/update-password` })
  return done('If that email has an account, a reset link is on its way.')
}
