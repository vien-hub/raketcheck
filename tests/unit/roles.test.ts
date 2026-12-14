import { describe, expect, it } from 'vitest'
import { isPublicPath, isRole, roleForPath, safeNext } from '@/lib/auth/roles'

describe('roles and routes', () => {
  it('maps URLs to modules', () => {
    expect(roleForPath('/resident/directory')).toBe('RESIDENT')
    expect(roleForPath('/worker')).toBe('SKILLED_WORKER')
    expect(roleForPath('/admin/audit-log')).toBe('ADMINISTRATOR')
    expect(roleForPath('/workers')).toBeNull()
  })
  it('knows the public pages', () => {
    expect(isPublicPath('/')).toBe(true)
    expect(isPublicPath('/register')).toBe(true)
    expect(isPublicPath('/auth/confirm')).toBe(true)
    expect(isPublicPath('/admin')).toBe(false)
  })
  it('recognizes role names', () => {
    expect(isRole('RESIDENT')).toBe(true)
    expect(isRole('Admin')).toBe(false)
  })
  it('only follows ?next= into the signed-in role\'s own module', () => {
    expect(safeNext('/resident/directory?trade=CARPENTRY_MASONRY&purok=Purok+3', 'RESIDENT')).toBe(
      '/resident/directory?trade=CARPENTRY_MASONRY&purok=Purok+3'
    )
    expect(safeNext('/resident/directory', 'SKILLED_WORKER')).toBeNull()
    expect(safeNext('//evil.example/resident', 'RESIDENT')).toBeNull()
    expect(safeNext('/\\evil.example/resident', 'RESIDENT')).toBeNull()
    expect(safeNext('https://evil.example/resident', 'RESIDENT')).toBeNull()
    expect(safeNext('/login', 'RESIDENT')).toBeNull()
    expect(safeNext(undefined, 'RESIDENT')).toBeNull()
  })
})
