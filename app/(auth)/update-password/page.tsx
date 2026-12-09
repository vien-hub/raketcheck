import { AuthCard } from '@/components/auth/AuthCard'
import { ActionForm, Input } from '@/components/ui'
import { updatePassword } from './actions'

// Reached from the reset email through /auth/confirm, which created a short recovery session.
export default function UpdatePasswordPage() {
  return (
    <AuthCard title="Choose a new password">
      <ActionForm action={updatePassword} submitLabel="Save password">
        <Input label="New password" name="password" type="password" autoComplete="new-password" required hint="At least 8 characters, with a letter and a number." />
        <Input label="Confirm password" name="confirm" type="password" autoComplete="new-password" required />
      </ActionForm>
    </AuthCard>
  )
}
