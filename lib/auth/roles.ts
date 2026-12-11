import type { Role } from '@/lib/domain/enums'
import { ROLES } from '@/lib/domain/enums'

// Where each role lands after login, and which URL prefix belongs to which role.
export const ROLE_HOME: Record<Role, string> = {
  RESIDENT: '/resident',
  SKILLED_WORKER: '/worker',
  ADMINISTRATOR: '/admin',
}

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value)
}

// Pages anyone can open without signing in (the proxy lets them through).
export const PUBLIC_PATHS = ['/login', '/register', '/reset-password', '/auth/confirm', '/api/health'] as const

export function isPublicPath(pathname: string): boolean {
  return pathname === '/' || PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

/** Which module a URL belongs to, e.g. "/worker/bookings" -> "SKILLED_WORKER". */
export function roleForPath(pathname: string): Role | null {
  for (const role of ROLES) {
    const home = ROLE_HOME[role]
    if (pathname === home || pathname.startsWith(home + '/')) return role
  }
  return null
}
