// Preview mode: when the Supabase variables are not set (for example a fresh Vercel import), the app runs on the
// sample data in lib/demo/data.ts so every screen can be opened. Nothing is saved; forms answer with
// DEMO_NOTICE. Setting NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY switches it off.
import type { Role } from '@/lib/domain/enums'

export function isDemoMode(): boolean {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
}

export const DEMO_ROLE_COOKIE = 'raketcheck_demo_role'

export const DEMO_NOTICE = 'Preview mode: changes are not saved. Connect Supabase to make this work for real.'

export const DEMO_USER_ID: Record<Role, string> = {
  RESIDENT: 'd0000000-0000-4000-8000-000000000001',
  SKILLED_WORKER: 'd0000000-0000-4000-8000-000000000101',
  ADMINISTRATOR: 'd0000000-0000-4000-8000-000000000201',
}
