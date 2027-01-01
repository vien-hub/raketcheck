import Link from 'next/link'
import { AuthCard } from '@/components/auth/AuthCard'
import { RegisterForm } from './RegisterForm'

export default async function RegisterPage({ searchParams }: PageProps<'/register'>) {
  const { role, next } = await searchParams
  const worker = role === 'SKILLED_WORKER'
  return (
    <AuthCard
      title={worker ? 'Join as a skilled worker' : 'Create an account'}
      subtitle={
        worker
          ? 'It is free. After signing up, upload your ID and barangay clearance to get Barangay-Verified.'
          : 'It is free and takes about a minute.'
      }
    >
      <RegisterForm defaultRole={worker ? 'SKILLED_WORKER' : 'RESIDENT'} next={typeof next === 'string' ? next : undefined} />
      <p className="mt-8 border-t pt-6 text-sm text-muted-foreground">
        Already registered?{' '}
        <Link href="/login" className="rounded-sm font-semibold text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Sign in
        </Link>
      </p>
    </AuthCard>
  )
}
