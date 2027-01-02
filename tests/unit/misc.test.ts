import { describe, expect, it } from 'vitest'
import { normalizeQuery } from '@/lib/data/directory'
import { friendlyDbError } from '@/lib/data/db-errors'
import { mapDashboardStats } from '@/lib/data/admin'
import { parseSubServices } from '@/lib/domain/worker-profile'
import { parseManilaDateTime, toManilaDateTimeLocal } from '@/lib/utils'

describe('directory query', () => {
  it('drops unknown trades and strips filter syntax', () => {
    expect(normalizeQuery({ trade: 'ROCKET_SCIENCE', purok: ' Purok 1%,() ' })).toEqual({ trade: null, subService: '', purok: 'Purok 1' })
    expect(normalizeQuery({ trade: 'CARPENTRY_MASONRY' }).trade).toBe('CARPENTRY_MASONRY')
  })
})

describe('database errors', () => {
  it('maps trigger prefixes and hides unknown errors', () => {
    expect(friendlyDbError({ code: 'P0001', message: 'booking locked: COMPLETED is final' })).toBe('This booking is already closed.')
    expect(friendlyDbError({ code: 'P0001', message: 'invalid schedule: the preferred date and time must be in the future' })).toBe(
      'Choose a date and time in the future.',
    )
    expect(friendlyDbError({ code: 'P0001', message: 'invalid status: a new booking starts as PENDING' })).toBe(
      'That change is not allowed for this record. Reload the page.',
    )
    expect(friendlyDbError({ code: 'P0001', message: 'not allowed: only an administrator resolves reports' })).toBe(
      'Only an administrator resolves reports.'
    )
    expect(friendlyDbError({ code: 'XX000', message: 'secret internals' })).not.toContain('secret')
  })
})

describe('dashboard stats', () => {
  it('maps the RPC result', () => {
    const s = mapDashboardStats({ residents: 4, workers: '2', bookings_by_status: { PENDING: 1 }, average_rating: '4.5' })
    expect(s).toMatchObject({ residents: 4, workers: 2, bookingsByStatus: { PENDING: 1 }, averageRating: 4.5, openReports: 0 })
    expect(mapDashboardStats(null)).toBeNull()
  })
})

describe('sub-services', () => {
  it('splits, trims and removes duplicates', () => {
    expect(parseSubServices('Pipe repair, leak , ,Pipe repair')).toEqual(['Pipe repair', 'leak'])
  })
})

describe('booking date and time in Philippine time (S5)', () => {
  it('reads the datetime-local value as UTC+8, whatever the server time zone', () => {
    expect(parseManilaDateTime('2027-01-05T10:00').toISOString()).toBe('2027-01-05T02:00:00.000Z')
    expect(parseManilaDateTime('2027-01-05T00:30:00').toISOString()).toBe('2027-01-04T16:30:00.000Z')
  })
  it('rejects anything that is not a datetime-local value', () => {
    for (const bad of ['', 'tomorrow', '2027-01-05', '2027-01-05T10:00Z', '2027-13-05T10:00']) expect(Number.isNaN(parseManilaDateTime(bad).getTime())).toBe(true)
  })
  it('gives the field minimum in Philippine time and round-trips', () => {
    const now = new Date('2027-01-04T16:30:00Z') // 12:30 AM on January 5 in Manila
    expect(toManilaDateTimeLocal(now)).toBe('2027-01-05T00:30')
    expect(parseManilaDateTime(toManilaDateTimeLocal(now)).getTime()).toBe(now.getTime())
  })
})
