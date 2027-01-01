import { FlaskConical } from 'lucide-react'
import type { CurrentProfile } from '@/lib/auth/session'
import { ROLE_LABEL } from '@/lib/domain/enums'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { isDemoMode } from '@/lib/demo/mode'
import { Brand } from '@/components/brand/Logo'
import { MobileNav } from './MobileNav'
import { NavLinks } from './NavLinks'
import { UserMenu } from './UserMenu'

// Shared frame for every module page: role-based sidebar (a drawer on phones), page header and the
// account menu with Sign out. Build each module's real UI inside {children}.
export default function DashboardShell({
  profile,
  title,
  subtitle,
  actions,
  children,
}: {
  profile: CurrentProfile
  title: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  const roleLabel = `${ROLE_LABEL[profile.role]}${profile.isHeadAdmin ? ' (Head)' : ''}`
  const demo = isDemoMode()

  return (
    <div className="min-h-dvh bg-surface">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-18 shrink-0 items-center border-b border-sidebar-border px-5">
          <Brand className="text-[1.375rem]" tagline="always" />
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto p-3">
          <p className="mt-2 mb-2 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{ROLE_LABEL[profile.role]}</p>
          <NavLinks role={profile.role} />
        </nav>
        <div className="flex items-center gap-1 border-t border-sidebar-border p-3">
          <div className="min-w-0 flex-1">
            <UserMenu name={profile.fullName} roleLabel={roleLabel} />
          </div>
          <ThemeToggle />
        </div>
      </aside>

      {/* Phone and tablet top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-1 border-b bg-sidebar px-2 sm:px-4 lg:hidden">
        <MobileNav role={profile.role} name={profile.fullName} roleLabel={roleLabel} />
        <Brand />
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <UserMenu name={profile.fullName} roleLabel={roleLabel} compact />
        </div>
      </header>

      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-7xl p-4 pb-12 md:p-8">
          {demo && (
            <div className="mb-6 flex items-start gap-2.5 rounded-lg border bg-card px-4 py-3 text-sm">
              <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>
                <span className="font-semibold">Preview mode.</span> You are looking at sample data and changes are not saved. Sign out to switch role.
              </p>
            </div>
          )}
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-muted-foreground md:text-base">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </header>
          <div className="flex flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
