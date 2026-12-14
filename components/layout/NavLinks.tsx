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
                'group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-all duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
                current
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-soft ring-1 ring-primary/10 ring-inset'
                  : 'text-muted-foreground hover:translate-x-0.5 hover:bg-accent hover:text-foreground'
              )}
            >
              {current && <span aria-hidden="true" className="absolute top-2 bottom-2 -left-3 w-1 rounded-r-full bg-sidebar-primary" />}
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors',
                  current ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'bg-muted text-muted-foreground group-hover:text-foreground'
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// Phone tab bar: the role's links as icons with short labels, pinned to the bottom within thumb reach.
export function BottomNav({ role }: { role: Role }) {
  const items = NAV_ITEMS[role]
  const active = useActiveHref(items)
  return (
    <nav
      aria-label="Main"
      className="glass fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_hsl(var(--shadow-color)/0.18)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-1">
        {items.map(({ href, short, label, icon: Icon }) => {
          const current = href === active
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                aria-label={label}
                className={cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none focus-visible:text-foreground',
                  current ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-12 items-center justify-center rounded-full transition-all duration-300',
                    current ? 'bg-secondary text-primary' : 'bg-transparent'
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span aria-hidden="true">{short}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
