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

/**
 * Where to send someone after they sign in, when they were stopped on the way to a page (the proxy adds
 * ?next=/resident/directory?trade=... to /login). Only a same-site path inside the person's own module is
 * accepted, so a crafted link cannot send them to another site or another role's pages.
 */
export function safeNext(next: unknown, role: Role): string | null {
  if (typeof next !== 'string' || next.length > 500) return null
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return null
  let url: URL
  try {
    url = new URL(next, 'http://local')
  } catch {
    return null
  }
  if (url.origin !== 'http://local' || roleForPath(url.pathname) !== role) return null
  return url.pathname + url.search
}
