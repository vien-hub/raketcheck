'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { NAV_ITEMS, type NavItem } from '@/lib/nav'
import type { Role } from '@/lib/domain/enums'

/** The longest matching prefix is the active link (so /worker does not stay active on /worker/profile). */
export function useActiveHref(items: NavItem[]) {
  const pathname = usePathname()
  return items
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + '/'))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href
}

// The role's sidebar links. Takes the role (not the items) because icons cannot be passed from a Server Component.
export function NavLinks({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const items = NAV_ITEMS[role]
  const active = useActiveHref(items)
  return (
    <ul className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon }) => {
        const current = href === active
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring max-lg:h-11',
                current
                  ? 'bg-sidebar-primary font-semibold text-sidebar-primary-foreground'
                  : 'font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-foreground'
              )}
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
