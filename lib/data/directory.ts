import { createClient } from '@/lib/supabase/server'
import { isOneOf, TRADE_CATEGORIES, type TradeCategory } from '@/lib/domain/enums'
import { isDemoMode } from '@/lib/demo/mode'
import { DEMO_WORKERS, demoWorkerProfile } from '@/lib/demo/data'

// S4 Search Worker Directory and View Worker Profile. Reads go through the worker_directory view, which lists
// only APPROVED workers with ACTIVE accounts, ranked by reliability score ("Update directory ranking", A5).

export type DirectoryEntry = {
  workerId: string
  fullName: string
  purokZone: string
  tradeCategory: TradeCategory | null
  subServices: string[]
  serviceRates: string
  reliabilityScore: number
  completedJobs: number
}

export type DirectoryQuery = { trade?: string; subService?: string; purok?: string }

/** Builds the search filters; a pure function so the rules are unit-tested. */
export function normalizeQuery(q: DirectoryQuery): { trade: TradeCategory | null; subService: string; purok: string } {
  const clean = (s: string | undefined) => (s ?? '').trim().slice(0, 60).replace(/[%_,()]/g, '')
  return {
    trade: isOneOf(TRADE_CATEGORIES, q.trade) ? q.trade : null,
    subService: clean(q.subService),
    purok: clean(q.purok),
  }
}

export async function searchWorkers(query: DirectoryQuery): Promise<DirectoryEntry[] | null> {
  const { trade, subService, purok } = normalizeQuery(query)
  if (isDemoMode()) {
    return DEMO_WORKERS.filter(
      (w) =>
        (!trade || w.tradeCategory === trade) &&
        (!purok || w.purokZone.toLowerCase().includes(purok.toLowerCase())) &&
        (!subService || w.subServices.some((s) => s.toLowerCase().includes(subService.toLowerCase())))
    )
  }
  const supabase = await createClient()
  let req = supabase
    .from('worker_directory')
    .select('worker_id, full_name, purok_zone, trade_category, sub_services, service_rates, reliability_score, completed_jobs')
    .order('reliability_score', { ascending: false })
    .order('completed_jobs', { ascending: false })
    .limit(100)
  if (trade) req = req.eq('trade_category', trade)
  if (purok) req = req.ilike('purok_zone', `%${purok}%`)
  if (subService) req = req.ilike('services_text', `%${subService.toLowerCase()}%`)

  const { data, error } = await req
  if (error) return null
  return data.map((w) => ({
    workerId: w.worker_id,
    fullName: w.full_name,
    purokZone: w.purok_zone,
    tradeCategory: w.trade_category,
    subServices: w.sub_services,
    serviceRates: w.service_rates,
    reliabilityScore: Number(w.reliability_score),
    completedJobs: w.completed_jobs,
  }))
}

export type Review = { ratingId: string; stars: number; comment: string; createdAt: string }

export type WorkerProfile = DirectoryEntry & {
  bio: string
  photos: { photoId: string; url: string }[]
  reviews: Review[]
}

export async function getWorkerProfile(workerId: string): Promise<WorkerProfile | null> {
  if (isDemoMode()) return demoWorkerProfile(workerId)
  const supabase = await createClient()
  const { data: w } = await supabase.from('worker_directory').select('*').eq('worker_id', workerId).maybeSingle()
  if (!w) return null

  const [{ data: photos }, { data: ratings }] = await Promise.all([
    supabase.from('portfolio_photos').select('photo_id, file_path').eq('worker_id', workerId).order('uploaded_at'),
    // ratings.worker_id is copied from the booking by a trigger, so reviews are readable without the bookings.
    supabase
      .from('ratings')
      .select('rating_id, stars, comment, created_at')
      .eq('worker_id', workerId)
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  return {
    workerId: w.worker_id,
    fullName: w.full_name,
    purokZone: w.purok_zone,
    tradeCategory: w.trade_category,
    subServices: w.sub_services,
    serviceRates: w.service_rates,
    reliabilityScore: Number(w.reliability_score),
    completedJobs: w.completed_jobs,
    bio: w.bio,
    photos: (photos ?? []).map((p) => ({
      photoId: p.photo_id,
      url: supabase.storage.from('portfolio').getPublicUrl(p.file_path).data.publicUrl,
    })),
    reviews: (ratings ?? []).map((r) => ({ ratingId: r.rating_id, stars: r.stars, comment: r.comment, createdAt: r.created_at })),
  }
}
