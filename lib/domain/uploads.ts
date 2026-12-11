// File rules for Activity Diagram A3 ("Validate file type (JPG, PNG, PDF) and size") and for portfolio photos
// (A8; Class Diagram C1 allows 0..3 PortfolioPhoto per worker). The storage buckets repeat the same limits
// (docs/database/storage.sql), so a direct upload that skips this check is still refused.

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const MAX_PORTFOLIO_PHOTOS = 3

export const DOCUMENT_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'] as const
export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png'] as const

const EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'application/pdf': 'pdf',
}

export type FileCheck = { ok: true; extension: string } | { ok: false; reason: string }

type FileLike = { size: number; type: string }

function check(file: FileLike | null | undefined, allowed: readonly string[], maxBytes: number, what: string): FileCheck {
  if (!file || file.size === 0) return { ok: false, reason: `Choose a file for the ${what}.` }
  if (!allowed.includes(file.type)) {
    const names = allowed.map((t) => EXTENSION[t].toUpperCase()).join(', ')
    return { ok: false, reason: `The ${what} must be a ${names} file.` }
  }
  if (file.size > maxBytes) return { ok: false, reason: `The ${what} must be ${maxBytes / 1024 / 1024} MB or smaller.` }
  return { ok: true, extension: EXTENSION[file.type] }
}

export function checkDocument(file: FileLike | null | undefined, what = 'document'): FileCheck {
  return check(file, DOCUMENT_MIME_TYPES, MAX_DOCUMENT_BYTES, what)
}

export function checkPortfolioPhoto(file: FileLike | null | undefined, currentCount: number): FileCheck {
  if (currentCount >= MAX_PORTFOLIO_PHOTOS) {
    return { ok: false, reason: `You can have up to ${MAX_PORTFOLIO_PHOTOS} portfolio photos. Remove one first.` }
  }
  return check(file, PHOTO_MIME_TYPES, MAX_PHOTO_BYTES, 'photo')
}

// ---------- Object paths ----------
// Files can be uploaded by the browser straight to Supabase Storage (so large files never pass through a Vercel
// function, which accepts at most 4.5 MB per request). The Server Action then receives only the object path and
// checks that it is one of the caller's own paths before saving it.

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'

/** verification-docs bucket: "<workerId>/government_id.pdf". */
export function documentPath(workerId: string, type: 'GOVERNMENT_ID' | 'BARANGAY_CLEARANCE', extension: string): string {
  return `${workerId}/${type.toLowerCase()}.${extension}`
}

export function isOwnDocumentPath(path: string, workerId: string, type: 'GOVERNMENT_ID' | 'BARANGAY_CLEARANCE'): boolean {
  if (!new RegExp(`^${UUID}$`).test(workerId)) return false
  return new RegExp(`^${workerId}/${type.toLowerCase()}\\.(jpg|png|pdf)$`).test(path)
}

/** portfolio bucket: "<workerId>/<random uuid>.jpg". */
export function isOwnPhotoPath(path: string, workerId: string): boolean {
  if (!new RegExp(`^${UUID}$`).test(workerId)) return false
  return new RegExp(`^${workerId}/${UUID}\\.(jpg|png)$`).test(path)
}
