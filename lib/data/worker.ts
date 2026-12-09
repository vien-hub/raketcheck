import { createClient } from '@/lib/supabase/server'
import type { DocumentType, TradeCategory, VerificationStatus } from '@/lib/domain/enums'
import { isDemoMode } from '@/lib/demo/mode'
import { DEMO_MY_WORKER } from '@/lib/demo/data'

// The signed-in worker's own record: profile fields, verification status (View Verification Status),
// uploaded documents, portfolio and ratings (View Ratings and Score). Import from Server Components only.

export type MyWorker = {
  tradeCategory: TradeCategory | null
  subServices: string[]
  serviceRates: string
  bio: string
  verificationStatus: VerificationStatus
  verificationRemarks: string | null
  reviewedAt: string | null
  submittedAt: string | null
  reliabilityScore: number
  completedJobs: number
  documents: { type: DocumentType; uploadedAt: string }[]
  photos: { photoId: string; url: string; filePath: string }[]
  ratings: { ratingId: string; stars: number; comment: string; createdAt: string }[]
}

export async function getMyWorker(workerId: string): Promise<MyWorker | null> {
  if (isDemoMode()) return DEMO_MY_WORKER
  const supabase = await createClient()
  const { data: w } = await supabase.from('skilled_workers').select('*').eq('worker_id', workerId).maybeSingle()
  if (!w) return null

  const [{ data: docs }, { data: photos }, { data: ratings }] = await Promise.all([
    supabase.from('verification_documents').select('document_type, uploaded_at').eq('worker_id', workerId),
    supabase.from('portfolio_photos').select('photo_id, file_path').eq('worker_id', workerId).order('uploaded_at'),
    supabase
      .from('ratings')
      .select('rating_id, stars, comment, created_at')
      .eq('worker_id', workerId)
      .order('created_at', { ascending: false }),
  ])

  return {
    tradeCategory: w.trade_category,
    subServices: w.sub_services,
    serviceRates: w.service_rates,
    bio: w.bio,
    verificationStatus: w.verification_status,
    verificationRemarks: w.verification_remarks,
    reviewedAt: w.reviewed_at,
    submittedAt: w.submitted_at,
    reliabilityScore: Number(w.reliability_score),
    completedJobs: w.completed_jobs,
    documents: (docs ?? []).map((d) => ({ type: d.document_type, uploadedAt: d.uploaded_at })),
    photos: (photos ?? []).map((p) => ({
      photoId: p.photo_id,
      filePath: p.file_path,
      url: supabase.storage.from('portfolio').getPublicUrl(p.file_path).data.publicUrl,
    })),
    ratings: (ratings ?? []).map((r) => ({ ratingId: r.rating_id, stars: r.stars, comment: r.comment, createdAt: r.created_at })),
  }
}
