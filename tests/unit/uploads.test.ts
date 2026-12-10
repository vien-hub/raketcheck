import { describe, expect, it } from 'vitest'
import { checkDocument, checkPortfolioPhoto, MAX_DOCUMENT_BYTES } from '@/lib/domain/uploads'

describe('document checks (A3)', () => {
  it('accepts JPG, PNG and PDF up to 5 MB', () => {
    expect(checkDocument({ type: 'application/pdf', size: 1000 })).toEqual({ ok: true, extension: 'pdf' })
    expect(checkDocument({ type: 'image/png', size: MAX_DOCUMENT_BYTES })).toEqual({ ok: true, extension: 'png' })
  })
  it('refuses other types, empty and oversized files', () => {
    expect(checkDocument({ type: 'image/gif', size: 10 }).ok).toBe(false)
    expect(checkDocument({ type: 'image/png', size: 0 }).ok).toBe(false)
    expect(checkDocument({ type: 'image/png', size: MAX_DOCUMENT_BYTES + 1 }).ok).toBe(false)
    expect(checkDocument(null).ok).toBe(false)
  })
})

describe('portfolio checks (A8)', () => {
  it('allows at most 3 photos, images only', () => {
    expect(checkPortfolioPhoto({ type: 'image/jpeg', size: 10 }, 2).ok).toBe(true)
    expect(checkPortfolioPhoto({ type: 'image/jpeg', size: 10 }, 3).ok).toBe(false)
    expect(checkPortfolioPhoto({ type: 'application/pdf', size: 10 }, 0).ok).toBe(false)
  })
})

import { documentPath, isOwnDocumentPath, isOwnPhotoPath } from '@/lib/domain/uploads'

describe('upload object paths', () => {
  const me = '11111111-2222-4333-8444-555555555555'
  const other = '99999999-2222-4333-8444-555555555555'
  const photo = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'

  it('builds and accepts the worker’s own document path', () => {
    const p = documentPath(me, 'GOVERNMENT_ID', 'pdf')
    expect(p).toBe(`${me}/government_id.pdf`)
    expect(isOwnDocumentPath(p, me, 'GOVERNMENT_ID')).toBe(true)
  })

  it('refuses another worker’s folder, the wrong type, and path tricks', () => {
    expect(isOwnDocumentPath(`${other}/government_id.pdf`, me, 'GOVERNMENT_ID')).toBe(false)
    expect(isOwnDocumentPath(`${me}/government_id.pdf`, me, 'BARANGAY_CLEARANCE')).toBe(false)
    expect(isOwnDocumentPath(`${me}/../${other}/government_id.pdf`, me, 'GOVERNMENT_ID')).toBe(false)
    expect(isOwnDocumentPath(`${me}/government_id.exe`, me, 'GOVERNMENT_ID')).toBe(false)
    expect(isOwnDocumentPath(`${me}/government_id.pdf`, '.*', 'GOVERNMENT_ID')).toBe(false)
  })

  it('accepts only uuid-named JPG or PNG photos in the worker’s folder', () => {
    expect(isOwnPhotoPath(`${me}/${photo}.jpg`, me)).toBe(true)
    expect(isOwnPhotoPath(`${me}/${photo}.pdf`, me)).toBe(false)
    expect(isOwnPhotoPath(`${other}/${photo}.png`, me)).toBe(false)
    expect(isOwnPhotoPath(`${me}/x.png`, me)).toBe(false)
  })
})
