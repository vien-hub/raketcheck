'use client'

import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/Sheet'
import type { Role } from '@/lib/domain/enums'
import { NavLinks } from './NavLinks'

// Phone and tablet menu: a button in the top bar that opens the sidebar links in a sheet.
export function MobileNav({ role, footer }: { role: Role; footer: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40">
        <Menu className="size-5" aria-hidden="true" />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>
      <SheetContent title="Menu">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <Brand />
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto p-3">
          <NavLinks role={role} onNavigate={() => setOpen(false)} />
        </nav>
        <div className="border-t border-sidebar-border p-3">{footer}</div>
      </SheetContent>
    </Sheet>
  )
}
