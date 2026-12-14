'use client'

import { useActionState } from 'react'
import { Loader2, MailCheck } from 'lucide-react'
import { Alert, Button, Input, Select } from '@/components/ui'
import { register, type RegisterState } from './actions'

const INITIAL: RegisterState = { errors: {}, sentTo: null, values: {} }

// defaultRole comes from /register?role=SKILLED_WORKER (the landing page links); next from a stopped search.
export function RegisterForm({ defaultRole = 'RESIDENT', next }: { defaultRole?: 'RESIDENT' | 'SKILLED_WORKER'; next?: string }) {
  const [state, formAction, pending] = useActionState(register, INITIAL)

  if (state.sentTo) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-10 text-center shadow-soft">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          <MailCheck className="size-6" aria-hidden="true" />
        </span>
        <p className="font-semibold">Check your email</p>
        <p className="text-sm text-muted-foreground">
          We sent a confirmation link to <strong className="text-foreground">{state.sentTo}</strong>. Open it to finish creating your account.
        </p>
      </div>
    )
  }

  const e = state.errors
  const v = state.values
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <Select
        label="I am a"
        name="role"
        defaultValue={v.role || defaultRole}
        error={e.role}
        options={[
          { value: 'RESIDENT', label: 'Resident looking for a worker' },
          { value: 'SKILLED_WORKER', label: 'Skilled worker offering services' },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Full name" name="fullName" defaultValue={v.fullName} autoComplete="name" required error={e.fullName} />
      <Input label="Mobile number" name="contactNumber" defaultValue={v.contactNumber} type="tel" autoComplete="tel" placeholder="09171234567" required error={e.contactNumber} />
      </div>
      <Input label="Purok / zone" name="purokZone" defaultValue={v.purokZone} required error={e.purokZone} />
      <Input label="Email" name="email" defaultValue={v.email} type="email" autoComplete="email" required error={e.email} />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 8 characters, with a letter and a number."
        error={e.password}
      />
      {e.form && (
        <Alert role="alert" tone="danger">
          {e.form}
        </Alert>
      )}
      <Button type="submit" size="lg" disabled={pending} className="mt-1">
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        {pending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
