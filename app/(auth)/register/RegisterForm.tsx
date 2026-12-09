'use client'

import { useActionState } from 'react'
import { Button, Input, Select } from '@/components/ui'
import { register, type RegisterState } from './actions'

const INITIAL: RegisterState = { errors: {}, sentTo: null }

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, INITIAL)

  if (state.sentTo) {
    return (
      <div role="status" className="rounded-xl bg-success-soft px-4 py-3 text-sm text-success">
        We sent a confirmation link to <strong>{state.sentTo}</strong>. Open it to finish creating your account.
      </div>
    )
  }

  const e = state.errors
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <Select
        label="I am a"
        name="role"
        defaultValue="RESIDENT"
        error={e.role}
        options={[
          { value: 'RESIDENT', label: 'Resident looking for a worker' },
          { value: 'SKILLED_WORKER', label: 'Skilled worker offering services' },
        ]}
      />
      <Input label="Full name" name="fullName" autoComplete="name" required error={e.fullName} />
      <Input label="Mobile number" name="contactNumber" type="tel" autoComplete="tel" placeholder="09171234567" required error={e.contactNumber} />
      <Input label="Purok / zone" name="purokZone" required error={e.purokZone} />
      <Input label="Email" name="email" type="email" autoComplete="email" required error={e.email} />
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
        <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
          {e.form}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
