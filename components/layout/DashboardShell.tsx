import { FlaskConical } from 'lucide-react'
import type { CurrentProfile } from '@/lib/auth/session'
import { ROLE_LABEL } from '@/lib/domain/enums'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { isDemoMode } from '@/lib/demo/mode'
import { Brand } from '@/components/brand/Logo'
import { BottomNav, NavLinks } from './NavLinks'
import { UserMenu } from './UserMenu'

// Shared frame for every module page: role-based sidebar (a bottom tab bar on phones), page header and the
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
    <div className="flex min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-18 items-center justify-between px-5">
          <Brand className="text-[1.375rem]" tagline="always" />
          <ThemeToggle />
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-3">
          <p className="mb-2 flex items-center gap-2 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            {ROLE_LABEL[profile.role]}
          </p>
          <NavLinks role={profile.role} />
        </nav>
        <div className="m-3 rounded-2xl border border-sidebar-border bg-card p-1.5 shadow-soft">
          <UserMenu name={profile.fullName} roleLabel={roleLabel} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phone and tablet top bar */}
        <header className="glass sticky top-0 z-30 flex h-14 items-center gap-2 border-b px-4 lg:hidden">
          <Brand />
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <UserMenu name={profile.fullName} roleLabel={roleLabel} compact />
          </div>
        </header>

        <main className="bg-glow mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">
          {demo && (
            <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-highlight-foreground/15 bg-highlight px-3.5 py-2.5 text-sm text-highlight-foreground">
              <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>
                <span className="font-semibold">Preview mode.</span> You are looking at sample data and changes are not saved. Sign out to switch role.
              </p>
            </div>
          )}
          <header className="mb-8 flex animate-fade-up flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-medium tracking-[-0.03em] sm:text-[32px]">{title}</h1>
              {subtitle && <p className="mt-1.5 max-w-[70ch] text-sm text-muted-foreground sm:text-[15px]">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </header>
          <div className="stagger flex flex-col gap-6">{children}</div>
        </main>
      </div>

      <BottomNav role={profile.role} />
    </div>
  )
}
