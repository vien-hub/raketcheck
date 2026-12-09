import Link from 'next/link'
import { AuthCard } from '@/components/auth/AuthCard'
import { RegisterForm } from './RegisterForm'

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create an account"
      subtitle="Skilled workers upload their ID and barangay clearance after confirming their email."
    >
      <RegisterForm />
      <p className="mt-6 text-sm text-muted">
        Already registered?{' '}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  )
}
