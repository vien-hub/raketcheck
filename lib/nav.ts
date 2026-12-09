import type { Role } from '@/lib/domain/enums'
import { ROLE_HOME } from '@/lib/auth/roles'

export type NavItem = { label: string; href: string }

// Sidebar links per role, grouped as in Use Case Diagram UC1. Every href has a page under app/(modules)/.
export const NAV_ITEMS: Record<Role, NavItem[]> = {
  RESIDENT: [
    { label: 'Dashboard', href: ROLE_HOME.RESIDENT },
    { label: 'Find a Worker', href: '/resident/directory' },
    { label: 'My Bookings', href: '/resident/bookings' },
  ],
  SKILLED_WORKER: [
    { label: 'Dashboard', href: ROLE_HOME.SKILLED_WORKER },
    { label: 'Verification', href: '/worker/verification' },
    { label: 'Profile and Portfolio', href: '/worker/profile' },
    { label: 'Booking Requests', href: '/worker/bookings' },
    { label: 'Ratings and Score', href: '/worker/ratings' },
  ],
  ADMINISTRATOR: [
    { label: 'Analytics', href: ROLE_HOME.ADMINISTRATOR },
    { label: 'Verification Queue', href: '/admin/verification' },
    { label: 'Reports', href: '/admin/reports' },
    { label: 'Users', href: '/admin/users' },
    { label: 'Audit Log', href: '/admin/audit-log' },
  ],
}
