'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ROLE_HOME, safeNext } from '@/lib/auth/roles'
import { createClient } from '@/lib/supabase/server'
import { validateRegistration, type RegistrationInput } from '@/lib/domain/registration'

export type RegisterState = {
  errors: Partial<Record<keyof RegistrationInput | 'form', string>>
  sentTo: string | null
  // What the person typed (never the password), sent back so the form can show it again after a failed
  // submit. React 19 clears a form after its action runs, so without this every field would come back empty.
  values: Partial<Record<Exclude<keyof RegistrationInput, 'password'>, string>>
}

function typedValues(formData: FormData): RegisterState['values'] {
  const get = (k: string) => {
    const v = formData.get(k)
    return typeof v === 'string' ? v : ''
  }
  return {
    role: get('role'),
    fullName: get('fullName'),
    contactNumber: get('contactNumber'),
    purokZone: get('purokZone'),
    email: get('email'),
  }
}

// A1 Register Account (UserAccount.register()). The database trigger on auth.users creates the profile row
// (and the skilled_workers row for workers) in the same step; Supabase Auth sends the confirmation email.
export async function register(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const values = typedValues(formData)
  if (isDemoMode()) return { errors: { form: DEMO_NOTICE }, sentTo: null, values }
  const result = validateRegistration(Object.fromEntries(formData))
  if (!result.ok) return { errors: result.errors, sentTo: null, values }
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
  if (error) {
    // Show Supabase's reason (for example "Email address is invalid" or a rate limit) so a failed sign-up
    // can be fixed instead of guessed at.
    return { errors: { form: `We could not create the account: ${error.message}` }, sentTo: null, values }
  }
  // Supabase returns a user with no identities when the email is already registered.
  if (data.user && data.user.identities?.length === 0) {
    return { errors: { email: 'That email is already in use.' }, sentTo: null, values }
  }

  // "Confirm email" switched off in Supabase (handy while testing): the user is signed in already.
  if (data.session) redirect(safeNext(formData.get('next'), v.role) ?? ROLE_HOME[v.role])
  return { errors: {}, sentTo: v.email, values }
}
