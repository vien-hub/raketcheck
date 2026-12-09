'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth/session'
import { ROLE_HOME } from '@/lib/auth/roles'

export type LoginState = { error: string | null }

// S1/A2 Log In: UserAccount.login(email, password) : Session. Suspended or deactivated accounts are refused.
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  if (!email || !password) return { error: 'Enter your email and password.' }
  if (email.length > 254 || password.length > 200) return { error: 'Invalid email or password.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  // Same message for every failure, so it does not reveal which emails exist.
  if (error) {
    if (error.code === 'email_not_confirmed') return { error: 'Confirm your email first. Check your inbox for the link.' }
    return { error: 'Invalid email or password.' }
  }

  const profile = await getCurrentProfile()
  if (!profile) {
    await supabase.auth.signOut()
    return { error: 'This account is suspended or deactivated. Contact the Livelihood Desk at the barangay hall.' }
  }
  redirect(ROLE_HOME[profile.role])
}

// UserAccount.logOut()
export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
