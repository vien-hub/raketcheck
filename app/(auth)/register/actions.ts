'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ROLE_HOME } from '@/lib/auth/roles'
import { createClient } from '@/lib/supabase/server'
import { validateRegistration, type RegistrationInput } from '@/lib/domain/registration'

export type RegisterState = {
  errors: Partial<Record<keyof RegistrationInput | 'form', string>>
  sentTo: string | null
}

// A1 Register Account (UserAccount.register()). The database trigger on auth.users creates the profile row
// (and the skilled_workers row for workers) in the same step; Supabase Auth sends the confirmation email.
export async function register(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  if (isDemoMode()) return { errors: { form: DEMO_NOTICE }, sentTo: null }
  const result = validateRegistration(Object.fromEntries(formData))
  if (!result.ok) return { errors: result.errors, sentTo: null }
  const v = result.value

  const origin = (await headers()).get('origin') ?? process.env.SITE_URL ?? ''
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm`,
      data: { full_name: v.fullName, contact_number: v.contactNumber, purok_zone: v.purokZone, role: v.role },
    },
  })
  if (error) return { errors: { form: 'We could not create the account. Try again in a moment.' }, sentTo: null }
  // Supabase returns a user with no identities when the email is already registered.
  if (data.user && data.user.identities?.length === 0) return { errors: { email: 'That email is already in use.' }, sentTo: null }

  // "Confirm email" switched off in Supabase (handy while testing): the user is signed in already.
  if (data.session) redirect(ROLE_HOME[v.role])
  return { errors: {}, sentTo: v.email }
}
