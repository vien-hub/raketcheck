import { logout } from '@/app/(auth)/login/actions'
import type { CurrentProfile } from '@/lib/auth/session'
import { ROLE_LABEL } from '@/lib/domain/enums'
import { NAV_ITEMS } from '@/lib/nav'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { isDemoMode } from '@/lib/demo/mode'
import { Brand } from './Brand'
import { NavLinks } from './NavLinks'

// Shared frame for every module page: role-based sidebar (top bar on phones), page header and sign-out.
// Build each module's real UI inside {children}.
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
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="flex flex-col gap-4 border-b border-border bg-rail p-4 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between">
          <Brand />
          <ThemeToggle />
        </div>
        <nav aria-label="Main">
          <NavLinks items={NAV_ITEMS[profile.role]} />
        </nav>
        <div className="mt-auto hidden flex-col gap-2 border-t border-border pt-4 lg:flex">
          <div>
            <p className="truncate text-sm font-semibold">{profile.fullName}</p>
            <p className="text-[13px] text-muted">
              {ROLE_LABEL[profile.role]}
              {profile.isHeadAdmin && ' (Head)'}
            </p>
          </div>
          <form action={logout}>
            <button className="h-9 w-full rounded-full text-left text-sm font-medium text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
        {isDemoMode() && (
          <p className="mb-6 rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground">
            Preview mode with sample data. Changes are not saved. Sign out to switch role.
          </p>
        )}
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3 lg:mb-8">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1 max-w-[70ch] text-sm text-muted">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <form action={logout} className="lg:hidden">
              <button className="h-9 rounded-full px-3 text-sm font-medium text-muted hover:text-foreground">Sign out</button>
            </form>
          </div>
        </header>
        <div className="flex flex-col gap-6">{children}</div>
      </main>
    </div>
  )
}
