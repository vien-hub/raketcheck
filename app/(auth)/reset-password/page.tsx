import Link from 'next/link'
import { AuthCard } from '@/components/auth/AuthCard'
import { ActionForm, Input } from '@/components/ui'
import { requestPasswordReset } from './actions'

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Reset your password" subtitle="We will email you a link to choose a new password.">
      <ActionForm action={requestPasswordReset} submitLabel="Send reset link" pendingLabel="Sending…">
        <Input label="Email" name="email" type="email" autoComplete="email" required />
      </ActionForm>
      <p className="mt-4 text-sm">
        <Link href="/login" className="text-muted hover:text-foreground hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  )
}
