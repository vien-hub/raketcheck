'use server'

import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { done, fail, type ActionState } from '@/lib/data/action-state'

// UserAccount.resetPassword(email). Always answers the same way, so it does not reveal which emails exist.
export async function requestPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.')
  const origin = (await headers()).get('origin') ?? process.env.SITE_URL ?? ''
  const supabase = await createClient()
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/confirm` })
  return done('If that email has an account, a reset link is on its way.')
}
