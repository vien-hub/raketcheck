'use client'

import { startTransition, useActionState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { fail, IDLE, type ActionState } from '@/lib/data/action-state'
import { createClient } from '@/lib/supabase/client'
import { checkDocument, checkPortfolioPhoto, documentPath } from '@/lib/domain/uploads'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Button, type ButtonVariant } from './Button'

/**
 * A file field that the browser uploads straight to Supabase Storage before the Server Action runs.
 * The action then gets "<field>Path" (the object path) instead of the file, so big files never hit the
 * 4.5 MB request limit of a Vercel function. Storage policies (docs/database/storage.sql) only let a user
 * write under their own "<userId>/" folder.
 */
export type DirectUpload =
  | { field: string; label: string; kind: 'document'; documentType: 'GOVERNMENT_ID' | 'BARANGAY_CLEARANCE' }
  | { field: string; label: string; kind: 'photo' }

const SUPABASE_READY = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

async function uploadFirst(form: FormData, uploads: DirectUpload[], ownerId: string): Promise<string | null> {
  const supabase = createClient()
  for (const u of uploads) {
    const file = form.get(u.field)
    if (!(file instanceof File) || file.size === 0) continue
    const check = u.kind === 'photo' ? checkPortfolioPhoto(file, 0) : checkDocument(file, u.label)
    if (!check.ok) return check.reason
    const bucket = u.kind === 'photo' ? 'portfolio' : 'verification-docs'
    const path =
      u.kind === 'photo'
        ? `${ownerId}/${crypto.randomUUID()}.${check.extension}`
        : documentPath(ownerId, u.documentType, check.extension)
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: u.kind === 'document', contentType: file.type })
    if (error) return `We could not upload the ${u.label}. Try again.`
    form.delete(u.field)
    form.set(`${u.field}Path`, path)
  }
  return null
}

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
  uploads,
  ownerId,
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
  /** File fields to upload from the browser first (see DirectUpload). Needs ownerId, the signed-in user's id. */
  uploads?: DirectUpload[]
  ownerId?: string
}) {
  const [state, formAction, pending] = useActionState(async (prev: ActionState, form: FormData) => {
    if (uploads?.length && ownerId && SUPABASE_READY) {
      const problem = await uploadFirst(form, uploads, ownerId)
      if (problem) return fail(problem)
    }
    return action(prev, form)
  }, IDLE)

  // React 19 empties a form after every <form action> submit, even when the action failed, which wipes
  // what the person typed. Submitting through onSubmit skips that automatic reset, so a failed save keeps
  // the fields; the form is cleared only after a successful one.
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state.success) formRef.current?.reset()
  }, [state])
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter)
    startTransition(() => formAction(form))
  }

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className={cn(inline ? 'inline-flex flex-col gap-1' : 'flex flex-col gap-4', className)}>
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {children}
      <div className={cn('flex flex-wrap items-center gap-3', inline && 'gap-1')}>
        <Button type="submit" variant={submitVariant} disabled={pending} title={confirmText}>
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {pending ? pendingLabel : submitLabel}
        </Button>
      </div>
      <p aria-live="polite" className="text-[13px]">
        {state.error && (
          <span className="inline-flex items-start gap-1.5 text-danger">
            <XCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {state.error}
          </span>
        )}
        {state.success && (
          <span className="inline-flex items-start gap-1.5 text-success">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {state.success}
          </span>
        )}
      </p>
    </form>
  )
}
