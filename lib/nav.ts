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

// `short` is the label under the icon in the phone tab bar, where space is tight.
export type NavItem = { label: string; short: string; href: string; icon: LucideIcon }

// Sidebar links per role, grouped as in Use Case Diagram UC1. Every href has a page under app/(modules)/.
export const NAV_ITEMS: Record<Role, NavItem[]> = {
  RESIDENT: [
    { label: 'Dashboard', short: 'Home', href: ROLE_HOME.RESIDENT, icon: LayoutDashboard },
    { label: 'Find a Worker', short: 'Find', href: '/resident/directory', icon: Search },
    { label: 'My Bookings', short: 'Bookings', href: '/resident/bookings', icon: CalendarCheck },
  ],
  SKILLED_WORKER: [
    { label: 'Dashboard', short: 'Home', href: ROLE_HOME.SKILLED_WORKER, icon: LayoutDashboard },
    { label: 'Verification', short: 'Verify', href: '/worker/verification', icon: BadgeCheck },
    { label: 'Profile and Portfolio', short: 'Profile', href: '/worker/profile', icon: UserRound },
    { label: 'Booking Requests', short: 'Requests', href: '/worker/bookings', icon: Inbox },
    { label: 'Ratings and Score', short: 'Ratings', href: '/worker/ratings', icon: Star },
  ],
  ADMINISTRATOR: [
    { label: 'Analytics', short: 'Analytics', href: ROLE_HOME.ADMINISTRATOR, icon: BarChart3 },
    { label: 'Verification Queue', short: 'Verify', href: '/admin/verification', icon: ShieldCheck },
    { label: 'Reports', short: 'Reports', href: '/admin/reports', icon: Flag },
    { label: 'Users', short: 'Users', href: '/admin/users', icon: Users },
    { label: 'Audit Log', short: 'Audit', href: '/admin/audit-log', icon: ScrollText },
  ],
}
