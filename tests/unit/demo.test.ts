import { afterEach, describe, expect, it, vi } from 'vitest'
import { isDemoMode } from '@/lib/demo/mode'
import { DEMO_MY_WORKER, DEMO_RESIDENT_BOOKINGS, DEMO_WORKERS, demoWorkerProfile } from '@/lib/demo/data'
import { reliabilityScore } from '@/lib/domain/rating'

afterEach(() => vi.unstubAllEnvs())

describe('preview mode', () => {
  it('is on only while the Supabase variables are missing', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')
    expect(isDemoMode()).toBe(true)
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://x.supabase.co')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'key')
    expect(isDemoMode()).toBe(false)
  })

  it('has consistent sample data', () => {
    const scores = DEMO_WORKERS.map((w) => w.reliabilityScore)
    expect(scores).toEqual([...scores].sort((a, b) => b - a)) // ranked like the real directory
    expect(DEMO_WORKERS.find((w) => w.completedJobs === 1)?.reliabilityScore).toBe(reliabilityScore([5]))
    expect(demoWorkerProfile(DEMO_WORKERS[0].workerId)?.reviews.length).toBeGreaterThan(0)
    expect(demoWorkerProfile('nope')).toBeNull()
    expect(DEMO_RESIDENT_BOOKINGS.some((b) => b.status === 'ACCEPTED' && b.workerMarkedDone)).toBe(true)
    expect(DEMO_MY_WORKER.verificationStatus).toBe('APPROVED')
  })
})
