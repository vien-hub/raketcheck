'use client'

import { useActionState } from 'react'
import { cn } from '@/lib/utils'
import { IDLE, type ActionState } from '@/lib/data/action-state'
import { Button, type ButtonVariant } from './Button'

// A form bound to one Server Action from lib/data/*-actions.ts. Shows the action's success or error message
// under the fields and disables the button while it runs. Hidden values go in `hidden`.
export function ActionForm({
  action,
  hidden,
  submitLabel,
  submitVariant = 'primary',
  pendingLabel = 'Saving…',
  children,
  className,
  inline = false,
  confirmText,
}: {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>
  hidden?: Record<string, string>
  submitLabel: string
  submitVariant?: ButtonVariant
  pendingLabel?: string
  children?: React.ReactNode
  className?: string
  /** One-row layout for a single button (accept, decline, cancel ...). */
  inline?: boolean
  /** Shown in the button's accessible description for destructive steps. */
  confirmText?: string
}) {
  const [state, formAction, pending] = useActionState(action, IDLE)
  return (
    <form action={formAction} className={cn(inline ? 'inline-flex flex-col gap-1' : 'flex flex-col gap-4', className)}>
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {children}
      <div className={cn('flex flex-wrap items-center gap-3', inline && 'gap-1')}>
        <Button type="submit" variant={submitVariant} disabled={pending} title={confirmText}>
          {pending ? pendingLabel : submitLabel}
        </Button>
      </div>
      <p aria-live="polite" className="text-[13px]">
        {state.error && <span className="text-danger">{state.error}</span>}
        {state.success && <span className="text-success">{state.success}</span>}
      </p>
    </form>
  )
}
