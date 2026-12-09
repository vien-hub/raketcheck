import Link from 'next/link'
import { AuthCard } from '@/components/auth/AuthCard'
import { buttonClass } from '@/components/ui'
import { isDemoMode } from '@/lib/demo/mode'
import { ROLE_LABEL, ROLES } from '@/lib/domain/enums'
import { enterDemo } from './actions'
import { LoginForm } from './LoginForm'

const NOTICES: Record<string, string> = {
  inactive: 'This account is suspended or deactivated. Contact the Livelihood Desk.',
  'link-expired': 'That link has expired or was already used. Request a new one.',
  confirmed: 'Email confirmed. You can sign in now.',
  'password-updated': 'Password updated. Sign in with your new password.',
}

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { notice } = await searchParams
  const text = typeof notice === 'string' ? NOTICES[notice] : undefined
  return (
    <AuthCard title="Sign in" subtitle="Residents, skilled workers and the Livelihood Desk.">
      {text && (
        <p role="status" className="mb-4 rounded-xl bg-info-soft px-3 py-2 text-sm text-info">
          {text}
        </p>
      )}
      {isDemoMode() ? (
        <div className="flex flex-col gap-3">
          <p className="rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground">
            Preview mode: the database is not connected yet, so you can explore every screen with sample data. Nothing
            you do is saved.
          </p>
          {ROLES.map((role) => (
            <form key={role} action={enterDemo}>
              <input type="hidden" name="role" value={role} />
              <button className={buttonClass(role === 'RESIDENT' ? 'primary' : 'outline', 'w-full')}>Explore as {ROLE_LABEL[role]}</button>
            </form>
          ))}
        </div>
      ) : (
        <LoginForm />
      )}
      <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm">
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
        <Link href="/reset-password" className="text-muted hover:text-foreground hover:underline">
          Forgot password?
        </Link>
      </div>
    </AuthCard>
  )
}
