'use client'

import { useActionState } from 'react'
import { Loader2 } from 'lucide-react'
import { Alert, Button, Input } from '@/components/ui'
import { login, type LoginState } from './actions'

const INITIAL: LoginState = { error: null }

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, INITIAL)
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Input label="Email" name="email" defaultValue={state.email} type="email" autoComplete="username" required />
      <Input label="Password" name="password" type="password" autoComplete="current-password" required />
      {state.error && (
        <Alert role="alert" tone="danger">
          {state.error}
        </Alert>
      )}
      <Button type="submit" size="lg" disabled={pending} className="mt-1">
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}
