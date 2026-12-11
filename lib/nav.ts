import {
  BadgeCheck,
  BarChart3,
  CalendarCheck,
  Flag,
  Inbox,
  LayoutDashboard,
  ScrollText,
  Search,
  ShieldCheck,
  Star,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/lib/domain/enums'
import { ROLE_HOME } from '@/lib/auth/roles'

export type NavItem = { label: string; href: string; icon: LucideIcon }

// Sidebar links per role, grouped as in Use Case Diagram UC1. Every href has a page under app/(modules)/.
export const NAV_ITEMS: Record<Role, NavItem[]> = {
  RESIDENT: [
    { label: 'Dashboard', href: ROLE_HOME.RESIDENT, icon: LayoutDashboard },
    { label: 'Find a Worker', href: '/resident/directory', icon: Search },
    { label: 'My Bookings', href: '/resident/bookings', icon: CalendarCheck },
  ],
  SKILLED_WORKER: [
    { label: 'Dashboard', href: ROLE_HOME.SKILLED_WORKER, icon: LayoutDashboard },
    { label: 'Verification', href: '/worker/verification', icon: BadgeCheck },
    { label: 'Profile and Portfolio', href: '/worker/profile', icon: UserRound },
    { label: 'Booking Requests', href: '/worker/bookings', icon: Inbox },
    { label: 'Ratings and Score', href: '/worker/ratings', icon: Star },
  ],
  ADMINISTRATOR: [
    { label: 'Analytics', href: ROLE_HOME.ADMINISTRATOR, icon: BarChart3 },
    { label: 'Verification Queue', href: '/admin/verification', icon: ShieldCheck },
    { label: 'Reports', href: '/admin/reports', icon: Flag },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Audit Log', href: '/admin/audit-log', icon: ScrollText },
  ],
}
