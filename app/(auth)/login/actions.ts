'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { DEMO_ROLE_COOKIE, isDemoMode } from '@/lib/demo/mode'
import { isRole, safeNext } from '@/lib/auth/roles'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth/session'
import { ROLE_HOME } from '@/lib/auth/roles'

// email is sent back so the field is not emptied after a failed sign-in (React 19 clears forms after an action).
export type LoginState = { error: string | null; email?: string }

// S1/A2 Log In: UserAccount.login(email, password) : Session. Suspended or deactivated accounts are refused.
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  if (isDemoMode()) return { error: 'Preview mode: choose a sample account below.', email }
  const password = String(formData.get('password') ?? '')
  if (!email || !password) return { error: 'Enter your email and password.', email }
  if (email.length > 254 || password.length > 200) return { error: 'Invalid email or password.', email }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  // Same message for every failure, so it does not reveal which emails exist.
  if (error) {
    if (error.code === 'email_not_confirmed') return { error: 'Confirm your email first. Check your inbox for the link.', email }
    return { error: 'Invalid email or password.', email }
  }

  const profile = await getCurrentProfile()
  if (!profile) {
    await supabase.auth.signOut()
    return { error: 'This account is suspended or deactivated. Contact the Livelihood Desk at the barangay hall.', email }
  }
  redirect(safeNext(formData.get('next'), profile.role) ?? ROLE_HOME[profile.role])
}

// UserAccount.logOut()
export async function logout() {
  if (isDemoMode()) {
    ;(await cookies()).delete(DEMO_ROLE_COOKIE)
    redirect('/login')
  }
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

// Preview mode only: sign in as one of the sample accounts in lib/demo/data.ts.
export async function enterDemo(formData: FormData) {
  const role = formData.get('role')
  if (!isDemoMode() || !isRole(role)) redirect('/login')
  ;(await cookies()).set(DEMO_ROLE_COOKIE, role, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8 })
  redirect(safeNext(formData.get('next'), role) ?? ROLE_HOME[role])
}
