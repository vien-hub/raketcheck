import Link from 'next/link'
import { AuthCard } from '@/components/auth/AuthCard'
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
      <LoginForm />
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
