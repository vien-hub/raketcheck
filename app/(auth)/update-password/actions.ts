'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { passwordProblem } from '@/lib/auth/password-policy'
import { fail, type ActionState } from '@/lib/data/action-state'

export async function updatePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const password = String(formData.get('password') ?? '')
  const problem = passwordProblem(password)
  if (problem) return fail(problem)
  if (password !== String(formData.get('confirm') ?? '')) return fail('The passwords do not match.')

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return fail('That link has expired. Request a new one.')
  await supabase.auth.signOut()
  redirect('/login?notice=password-updated')
}
