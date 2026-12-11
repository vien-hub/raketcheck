import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isDemoMode } from '@/lib/demo/mode'

// Setup check: open /api/health after deploying to see which setup steps are done (README, "Connect the
// backend"). It answers only yes/no and step names, never keys, user data or raw errors.
export const dynamic = 'force-dynamic'

type Check = 'ok' | 'missing' | 'error'

export async function GET() {
  if (isDemoMode()) {
    return NextResponse.json({
      mode: 'preview',
      next_step: 'Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel, then redeploy.',
    })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anon = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } })

  // Signed-out visitors have no rights on the tables, so "permission denied" (42501) proves the table exists
  // and RLS is on; "does not exist" means setup.sql has not been run.
  const exists = async (probe: PromiseLike<{ error: { code?: string } | null }>): Promise<Check> => {
    try {
      const { error } = await probe
      if (!error || error.code === '42501') return 'ok'
      if (error.code === '42P01' || error.code === 'PGRST205' || error.code === 'PGRST202' || error.code === '42883') return 'missing'
      return 'error'
    } catch {
      return 'error'
    }
  }

  const [tables, functions] = await Promise.all([
    exists(anon.from('bookings').select('booking_id', { head: true, count: 'exact' })),
    exists(anon.rpc('dashboard_stats')),
  ])

  let storage: Check | 'needs SUPABASE_ADMIN_KEY to check' = 'needs SUPABASE_ADMIN_KEY to check'
  let adminKey: Check = 'missing'
  const key = process.env.SUPABASE_ADMIN_KEY
  if (key) {
    const admin = createClient(url, key, { auth: { persistSession: false } })
    const { data, error } = await admin.storage.listBuckets()
    adminKey = error ? 'error' : 'ok'
    if (!error) {
      const ids = new Set((data ?? []).map((b) => b.id))
      storage = ids.has('verification-docs') && ids.has('portfolio') ? 'ok' : 'missing'
    }
  }

  const ready = tables === 'ok' && functions === 'ok' && storage !== 'missing'
  return NextResponse.json({
    mode: 'live',
    ready,
    checks: {
      database_tables: tables,
      database_functions: functions,
      storage_buckets: storage,
      admin_key: adminKey,
    },
    next_step: ready
      ? 'Backend is connected. Register an account, then make the first head administrator with seed.sql.'
      : 'Run docs/database/setup.sql in the Supabase SQL Editor.',
  })
}
