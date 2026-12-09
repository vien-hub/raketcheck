'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth/session'
import { isOneOf, TRADE_CATEGORIES, type DocumentType } from '@/lib/domain/enums'
import { checkDocument, checkPortfolioPhoto } from '@/lib/domain/uploads'
import { parseSubServices } from '@/lib/domain/worker-profile'
import { done, fail, type ActionState } from './action-state'
import { friendlyDbError } from './db-errors'

async function requireWorker() {
  const profile = await getCurrentProfile()
  return profile && profile.role === 'SKILLED_WORKER' ? profile : null
}

// A3 first step / A8 Manage Profile: trade category, sub-services, rates, bio; and the profile row's purok/contact.
export async function updateWorkerProfile(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await requireWorker()
  if (!profile) return fail('Only skilled workers can edit a worker profile.')

  const trade = String(form.get('tradeCategory') ?? '')
  if (!isOneOf(TRADE_CATEGORIES, trade)) return fail('Choose one of the 5 trade categories.')
  const subServices = parseSubServices(String(form.get('subServices') ?? ''))
  if (subServices.length === 0) return fail('List at least one service you offer.')
  const serviceRates = String(form.get('serviceRates') ?? '').trim().slice(0, 500)
  if (!serviceRates) return fail('Enter your rates, for example "₱500 per visit".')
  const bio = String(form.get('bio') ?? '').trim().slice(0, 1000)
  const purokZone = String(form.get('purokZone') ?? '').trim().slice(0, 60)
  if (!purokZone) return fail('Enter your purok or zone.')

  const supabase = await createClient()
  const [{ error: e1 }, { error: e2 }] = await Promise.all([
    supabase
      .from('skilled_workers')
      .update({ trade_category: trade, sub_services: subServices, service_rates: serviceRates, bio })
      .eq('worker_id', profile.id),
    supabase.from('profiles').update({ purok_zone: purokZone }).eq('user_id', profile.id),
  ])
  if (e1 || e2) return fail(friendlyDbError(e1 ?? e2))

  revalidatePath('/worker', 'layout')
  return done('Profile saved.')
}

// S2/A3 Upload ID and Barangay Clearance. Needs the data privacy consent; files go to the PRIVATE bucket.
// When both documents are present the database sets the status to PENDING (re-review after a rejection).
export async function uploadDocuments(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await requireWorker()
  if (!profile) return fail('Only skilled workers can upload verification documents.')
  if (form.get('consent') !== 'on') return fail('You need to agree to the data privacy notice to continue.')

  const files: { type: DocumentType; file: File | null; label: string }[] = [
    { type: 'GOVERNMENT_ID', file: form.get('governmentId') as File | null, label: 'government ID' },
    { type: 'BARANGAY_CLEARANCE', file: form.get('barangayClearance') as File | null, label: 'barangay clearance' },
  ]
  const chosen = files.filter((f) => f.file && f.file.size > 0)
  if (chosen.length === 0) return fail('Choose your government ID and barangay clearance.')

  const supabase = await createClient()
  const consentAt = new Date().toISOString()
  for (const { type, file, label } of chosen) {
    const check = checkDocument(file, label)
    if (!check.ok) return fail(check.reason)
    const path = `${profile.id}/${type.toLowerCase()}.${check.extension}`
    const { error: upErr } = await supabase.storage
      .from('verification-docs')
      .upload(path, file!, { upsert: true, contentType: file!.type })
    if (upErr) return fail(`We could not upload your ${label}. Try again.`)
    const { error } = await supabase
      .from('verification_documents')
      .upsert(
        { worker_id: profile.id, document_type: type, file_path: path, consent_at: consentAt, uploaded_at: consentAt },
        { onConflict: 'worker_id,document_type' }
      )
    if (error) return fail(friendlyDbError(error))
  }

  revalidatePath('/worker', 'layout')
  return done(
    chosen.length === 2
      ? 'Documents uploaded. The Livelihood Desk will review them.'
      : 'Document uploaded. Upload the other one to submit for review.'
  )
}

// A8 Manage Portfolio: add a photo (0..3).
export async function addPortfolioPhoto(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await requireWorker()
  if (!profile) return fail('Only skilled workers have a portfolio.')

  const supabase = await createClient()
  const { count } = await supabase
    .from('portfolio_photos')
    .select('photo_id', { count: 'exact', head: true })
    .eq('worker_id', profile.id)
  const file = form.get('photo') as File | null
  const check = checkPortfolioPhoto(file, count ?? 0)
  if (!check.ok) return fail(check.reason)

  const path = `${profile.id}/${crypto.randomUUID()}.${check.extension}`
  const { error: upErr } = await supabase.storage.from('portfolio').upload(path, file!, { contentType: file!.type })
  if (upErr) return fail('We could not upload the photo. Try again.')
  const { error } = await supabase.from('portfolio_photos').insert({ worker_id: profile.id, file_path: path })
  if (error) {
    await supabase.storage.from('portfolio').remove([path])
    return fail(friendlyDbError(error))
  }

  revalidatePath('/worker/profile')
  return done('Photo added.')
}

export async function removePortfolioPhoto(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await requireWorker()
  if (!profile) return fail('Only skilled workers have a portfolio.')
  const photoId = String(form.get('photoId') ?? '')

  const supabase = await createClient()
  const { data: photo } = await supabase
    .from('portfolio_photos')
    .select('file_path')
    .eq('photo_id', photoId)
    .eq('worker_id', profile.id)
    .maybeSingle()
  if (!photo) return fail('Photo not found.')

  const { error } = await supabase.from('portfolio_photos').delete().eq('photo_id', photoId)
  if (error) return fail(friendlyDbError(error))
  await supabase.storage.from('portfolio').remove([photo.file_path])

  revalidatePath('/worker/profile')
  return done('Photo removed.')
}
