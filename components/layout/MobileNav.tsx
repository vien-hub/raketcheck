'use client'

import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/Sheet'
import type { Role } from '@/lib/domain/enums'
import { NavLinks } from './NavLinks'
import { UserMenu } from './UserMenu'

// Phone and tablet menu: the same links as the desktop sidebar, in a drawer that closes after a tap.
export function MobileNav({ role, name, roleLabel }: { role: Role; name: string; roleLabel: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex size-11 items-center justify-center rounded-lg text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
        <Menu className="size-5" aria-hidden="true" />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>
      <SheetContent title="Menu">
        <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-5">
          <Brand />
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto p-3">
          <NavLinks role={role} onNavigate={() => setOpen(false)} />
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <UserMenu name={name} roleLabel={roleLabel} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
