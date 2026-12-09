import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getCurrentProfile, type CurrentProfile } from '@/lib/auth/session'
import type { Database } from '@/types/database.types'

// The ONLY module that reads the server-side admin key (env SUPABASE_ADMIN_KEY). That key bypasses
// Row Level Security, so:
//   - `import 'server-only'` makes the build fail if a Client Component ever imports this file;
//   - the key is never logged, returned, put in an error message, or given a NEXT_PUBLIC_ name;
//   - the client is only handed out AFTER the caller's own session proves they are the HEAD administrator.
// Used for one step only: "Provision Administrator Account" (Use Case UC1, <<extend>> [head Administrator]),
// which has to create an Auth user.

export type AdminContext = { admin: SupabaseClient<Database>; profile: CurrentProfile }

export async function getAdminClientForHeadAdmin(): Promise<AdminContext | null> {
  const profile = await getCurrentProfile()
  if (!profile || profile.role !== 'ADMINISTRATOR' || !profile.isHeadAdmin) return null

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_ADMIN_KEY
  if (!url || !key) throw new Error('The admin client is not configured on the server.')

  const admin = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return { admin, profile }
}
