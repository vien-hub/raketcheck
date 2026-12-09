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
