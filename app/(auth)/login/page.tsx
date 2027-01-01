import Link from 'next/link'
import { ArrowRight, Home, ShieldCheck, Wrench } from 'lucide-react'
import { AuthCard } from '@/components/auth/AuthCard'
import { Alert, buttonClass } from '@/components/ui'
import { isDemoMode } from '@/lib/demo/mode'
import { ROLE_LABEL, ROLES, type Role } from '@/lib/domain/enums'
import { enterDemo } from './actions'
import { LoginForm } from './LoginForm'

const ROLE_ICON: Record<Role, typeof Home> = { RESIDENT: Home, SKILLED_WORKER: Wrench, ADMINISTRATOR: ShieldCheck }

const NOTICES: Record<string, string> = {
  inactive: 'This account is suspended or deactivated. Contact the Livelihood Desk.',
  'link-expired': 'That link has expired or was already used. Request a new one.',
  confirmed: 'Email confirmed. You can sign in now.',
  'password-updated': 'Password updated. Sign in with your new password.',
}

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { notice, next: nextParam } = await searchParams
  const next = typeof nextParam === 'string' ? nextParam : undefined
  const text = typeof notice === 'string' ? NOTICES[notice] : undefined
  return (
    <AuthCard title="Sign in" subtitle="Residents, skilled workers and the Livelihood Desk.">
      {text && (
        <Alert role="status" tone="info" className="mb-5">
          {text}
        </Alert>
      )}
      {isDemoMode() ? (
        <div className="flex flex-col gap-3">
          <Alert tone="highlight" title="Preview mode" className="mb-2">
            The database is not connected yet, so you can explore every screen with sample data. Nothing you do is saved.
          </Alert>
          {ROLES.map((role) => {
            const Icon = ROLE_ICON[role]
            return (
              <form key={role} action={enterDemo}>
                <input type="hidden" name="role" value={role} />
                {next && <input type="hidden" name="next" value={next} />}
                <button className={buttonClass('outline', 'group h-auto min-h-14 w-full justify-start gap-3 px-3 py-2 text-left whitespace-normal hover:border-foreground max-lg:h-auto')}>
                  <span className="flex size-9 items-center justify-center rounded-lg bg-brand text-brand-foreground">
                    <Icon aria-hidden="true" />
                  </span>
                  Explore as {ROLE_LABEL[role]}
                  <ArrowRight className="ml-auto text-muted-foreground" aria-hidden="true" />
                </button>
              </form>
            )
          })}
        </div>
      ) : (
        <LoginForm next={next} />
      )}
      <p className="mt-8 border-t pt-6 text-sm text-muted-foreground">
        New to RaketCheck?{' '}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : '/register'}
          className="rounded-sm font-semibold text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Create an account
        </Link>
      </p>
    </AuthCard>
  )
}
