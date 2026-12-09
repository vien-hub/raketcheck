'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import type { NavItem } from '@/lib/nav'

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  // The longest matching prefix is the active link (so /worker does not stay active on /worker/profile).
  const active = items
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + '/'))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href
  return (
    <ul className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={item.href === active ? 'page' : undefined}
            className={cn(
              'flex h-10 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring',
              item.href === active ? 'bg-rail-active text-rail-active-foreground' : 'text-muted hover:bg-hover-tint hover:text-foreground'
            )}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
