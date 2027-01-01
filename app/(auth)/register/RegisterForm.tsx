'use client'

import { useActionState } from 'react'
import { Check, Home, Loader2, MailCheck, Wrench } from 'lucide-react'
import { Alert, Button, FIELD_ERROR, FIELD_LABEL, Input } from '@/components/ui'
import { register, type RegisterState } from './actions'

const INITIAL: RegisterState = { errors: {}, sentTo: null, values: {} }

const ROLE_CARDS = [
  { value: 'RESIDENT', label: 'Resident', text: 'I need a worker', icon: Home },
  { value: 'SKILLED_WORKER', label: 'Skilled Worker', text: 'I offer services', icon: Wrench },
] as const

// defaultRole comes from /register?role=SKILLED_WORKER (the landing page links); next from a stopped search.
export function RegisterForm({ defaultRole = 'RESIDENT', next }: { defaultRole?: 'RESIDENT' | 'SKILLED_WORKER'; next?: string }) {
  const [state, formAction, pending] = useActionState(register, INITIAL)

  if (state.sentTo) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-xl border bg-card px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full border border-success-line bg-success-soft text-success">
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
      <fieldset aria-describedby={e.role ? 'role-error' : undefined}>
        <legend className={FIELD_LABEL}>I am a</legend>
        <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
          {ROLE_CARDS.map(({ value, label, text, icon: Icon }) => (
            <label
              key={value}
              className="group relative flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-foreground has-checked:border-foreground has-checked:bg-brand/20 has-checked:ring-1 has-checked:ring-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            >
              <input type="radio" name="role" value={value} defaultChecked={(v.role || defaultRole) === value} className="sr-only" />
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-muted-foreground">{text}</span>
              </span>
              <span
                aria-hidden="true"
                className="ml-auto hidden size-5 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground group-has-checked:flex"
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
            </label>
          ))}
        </div>
        {e.role && (
          <p id="role-error" className={`mt-1.5 ${FIELD_ERROR}`}>
            {e.role}
          </p>
        )}
      </fieldset>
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
      <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full font-bold">
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        {pending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
