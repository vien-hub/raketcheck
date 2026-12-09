import { describe, expect, it } from 'vitest'
import { isPublicPath, isRole, roleForPath } from '@/lib/auth/roles'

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
})
