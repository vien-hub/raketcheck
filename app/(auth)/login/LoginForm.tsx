'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { Loader2 } from 'lucide-react'
import { Alert, Button, Input } from '@/components/ui'
import { login, type LoginState } from './actions'

const INITIAL: LoginState = { error: null }

// `next` is the page the person was heading to; the action only follows it if it is safe (lib/auth/roles.ts).
export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(login, INITIAL)
  return (
    <form action={formAction} className="flex flex-col gap-5">
      {next && <input type="hidden" name="next" value={next} />}
      <Input label="Email" name="email" defaultValue={state.email} type="email" autoComplete="username" required />
      <Input label="Password" name="password" type="password" autoComplete="current-password" required />
      <Link href="/reset-password" className="-mt-2 w-fit rounded-sm text-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Forgot password?
      </Link>
      {state.error && (
        <Alert role="alert" tone="danger">
          {state.error}
        </Alert>
      )}
      <Button type="submit" disabled={pending} className="h-11 w-full font-bold">
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}
