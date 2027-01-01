'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth/session'
import { isOneOf, TRADE_CATEGORIES, type DocumentType } from '@/lib/domain/enums'
import {
  checkDocument,
  checkPortfolioPhoto,
  documentPath,
  isOwnDocumentPath,
  isOwnPhotoPath,
  MAX_PORTFOLIO_PHOTOS,
} from '@/lib/domain/uploads'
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
//
// Two ways in, both checked the same way:
//   - the browser already uploaded the file to Storage (DirectUpload in components/ui/ActionForm.tsx) and sends only the
//     object path in "<field>Path"; this is what runs on Vercel, where a request body is capped at 4.5 MB;
//   - or the form sends the File itself (fallback when JavaScript is off), and the server uploads it.
export async function uploadDocuments(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await requireWorker()
  if (!profile) return fail('Only skilled workers can upload verification documents.')
  if (form.get('consent') !== 'on') return fail('You need to agree to the data privacy notice to continue.')

  const supabase = await createClient()
  const { data: me } = await supabase.from('skilled_workers').select('trade_category').eq('worker_id', profile.id).maybeSingle()
  if (!me?.trade_category) return fail('Set your trade category in Profile and Portfolio first.')

  const fields: { type: DocumentType; field: string; label: string }[] = [
    { type: 'GOVERNMENT_ID', field: 'governmentId', label: 'government ID' },
    { type: 'BARANGAY_CLEARANCE', field: 'barangayClearance', label: 'barangay clearance' },
  ]
  const consentAt = new Date().toISOString()
  let saved = 0

  for (const { type, field, label } of fields) {
    let path = String(form.get(`${field}Path`) ?? '')
    const file = form.get(field)

    if (path) {
      if (!isOwnDocumentPath(path, profile.id, type)) return fail(`The ${label} upload is not valid. Try again.`)
      if (!(await objectExists(supabase, 'verification-docs', path))) return fail(`We could not find your ${label}. Upload it again.`)
    } else if (file instanceof File && file.size > 0) {
      const check = checkDocument(file, label)
      if (!check.ok) return fail(check.reason)
      path = documentPath(profile.id, type, check.extension)
      const { error: upErr } = await supabase.storage
        .from('verification-docs')
        .upload(path, file, { upsert: true, contentType: file.type })
      if (upErr) return fail(`We could not upload your ${label}. Try again.`)
    } else {
      continue
    }

    // Insert the first time, update on a re-upload. (Not an upsert: the worker may not rewrite worker_id or
    // document_type, and an upsert would ask for that right.)
    const { data: existing } = await supabase
      .from('verification_documents')
      .select('document_id')
      .eq('worker_id', profile.id)
      .eq('document_type', type)
      .maybeSingle()
    const { error } = existing
      ? await supabase
          .from('verification_documents')
          .update({ file_path: path, consent_at: consentAt, uploaded_at: consentAt })
          .eq('document_id', existing.document_id)
      : await supabase
          .from('verification_documents')
          .insert({ worker_id: profile.id, document_type: type, file_path: path, consent_at: consentAt })
    if (error) return fail(friendlyDbError(error))
    saved++
  }
  if (saved === 0) return fail('Choose your government ID and barangay clearance.')

  revalidatePath('/worker', 'layout')
  return done(
    saved === 2
      ? 'Documents uploaded. The Livelihood Desk will review them.'
      : 'Document uploaded. Upload the other one to submit for review.'
  )
}

// A8 Manage Portfolio: add a photo (0..3). Same two ways in as uploadDocuments ("photoPath" or the File).
export async function addPortfolioPhoto(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const profile = await requireWorker()
  if (!profile) return fail('Only skilled workers have a portfolio.')

  const supabase = await createClient()
  const { count } = await supabase
    .from('portfolio_photos')
    .select('photo_id', { count: 'exact', head: true })
    .eq('worker_id', profile.id)

  let path = String(form.get('photoPath') ?? '')
  if (path) {
    if ((count ?? 0) >= MAX_PORTFOLIO_PHOTOS) {
      await supabase.storage.from('portfolio').remove([path])
      return fail(`You can have up to ${MAX_PORTFOLIO_PHOTOS} portfolio photos. Remove one first.`)
    }
    if (!isOwnPhotoPath(path, profile.id)) return fail('That upload is not valid. Try again.')
    if (!(await objectExists(supabase, 'portfolio', path))) return fail('We could not find the photo. Upload it again.')
  } else {
    const file = form.get('photo') as File | null
    const check = checkPortfolioPhoto(file, count ?? 0)
    if (!check.ok) return fail(check.reason)
    path = `${profile.id}/${crypto.randomUUID()}.${check.extension}`
    const { error: upErr } = await supabase.storage.from('portfolio').upload(path, file!, { contentType: file!.type })
    if (upErr) return fail('We could not upload the photo. Try again.')
  }

  const { error } = await supabase.from('portfolio_photos').insert({ worker_id: profile.id, file_path: path })
  if (error) {
    await supabase.storage.from('portfolio').remove([path])
    return fail(friendlyDbError(error))
  }

  revalidatePath('/worker/profile')
  return done('Photo added.')
}

async function objectExists(supabase: Awaited<ReturnType<typeof createClient>>, bucket: string, path: string): Promise<boolean> {
  const slash = path.lastIndexOf('/')
  const { data } = await supabase.storage.from(bucket).list(path.slice(0, slash), { search: path.slice(slash + 1), limit: 5 })
  return (data ?? []).some((o) => o.name === path.slice(slash + 1))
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
