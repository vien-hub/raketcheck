import { cache } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isRole, ROLE_HOME } from '@/lib/auth/roles'
import type { Role } from '@/lib/domain/enums'
import { cookies } from 'next/headers'
import { DEMO_ROLE_COOKIE, isDemoMode } from '@/lib/demo/mode'
import { DEMO_PROFILES } from '@/lib/demo/data'

export type CurrentProfile = {
  id: string
  email: string
  fullName: string
  purokZone: string
  contactNumber: string
  role: Role
  /** Only meaningful for ADMINISTRATOR. */
  isHeadAdmin: boolean
}

// The signed-in user's profile, or null when signed out, not ACTIVE, or without a profile row.
// Wrapped in cache(): within one request the round trips are made once.
export const getCurrentProfile = cache(async function getCurrentProfile(): Promise<CurrentProfile | null> {
  if (isDemoMode()) {
    const role = (await cookies()).get(DEMO_ROLE_COOKIE)?.value
    return isRole(role) ? DEMO_PROFILES[role] : null
  }
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const user = userData.user
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_id, full_name, email, contact_number, purok_zone, role, account_status')
    .eq('user_id', user.id)
    .single()
  if (!profile || profile.account_status !== 'ACTIVE' || !isRole(profile.role)) return null

  let isHeadAdmin = false
  if (profile.role === 'ADMINISTRATOR') {
    const { data: admin } = await supabase
      .from('administrators')
      .select('is_head_admin')
      .eq('admin_id', user.id)
      .maybeSingle()
    isHeadAdmin = admin?.is_head_admin ?? false
  }

  return {
    id: profile.user_id,
    email: profile.email,
    fullName: profile.full_name,
    purokZone: profile.purok_zone,
    contactNumber: profile.contact_number,
    role: profile.role,
    isHeadAdmin,
  }
})

// Call at the top of a module page. Sends signed-out users to /login and
// users with another role to their own dashboard.
export async function requireRole(role: Role): Promise<CurrentProfile> {
  const profile = await getCurrentProfile()
  if (!profile) redirect('/login')
  if (profile.role !== role) redirect(ROLE_HOME[profile.role])
  return profile
}
