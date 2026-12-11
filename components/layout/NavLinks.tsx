'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from '@/lib/nav'
import type { Role } from '@/lib/domain/enums'

// The role's sidebar links. Takes the role (not the items) because icons cannot be passed from a Server Component.
export function NavLinks({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const items = NAV_ITEMS[role]
  const pathname = usePathname()
  // The longest matching prefix is the active link (so /worker does not stay active on /worker/profile).
  const active = items
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + '/'))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const current = href === active
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
                current
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon
                className={cn('size-[18px] shrink-0', current ? 'text-sidebar-primary' : 'text-muted-foreground group-hover:text-foreground')}
                aria-hidden="true"
              />
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
