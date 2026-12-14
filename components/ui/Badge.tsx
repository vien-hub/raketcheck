import { BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { humanize } from '@/lib/domain/enums'

// Small status tag. The word is always there; colour only reinforces it.
const tones = {
  success: 'bg-success-soft text-success ring-success/15',
  warning: 'bg-warning-soft text-warning ring-warning/15',
  danger: 'bg-danger-soft text-danger ring-danger/15',
  info: 'bg-info-soft text-info ring-info/15',
  neutral: 'bg-neutral-soft text-neutral ring-neutral/15',
  highlight: 'bg-highlight text-highlight-foreground ring-highlight-foreground/15',
} as const

export type BadgeTone = keyof typeof tones

export function Badge({ className, tone = 'neutral', ...props }: React.ComponentProps<'span'> & { tone?: BadgeTone }) {
  return (
    <span
      data-slot="badge"
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset [&_svg]:size-3.5',
        tones[tone],
        className
      )}
      {...props}
    />
  )
}

/** The green "Barangay-Verified" tag shown on listed workers. */
export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <Badge tone="success" className={className}>
      <BadgeCheck aria-hidden="true" />
      Barangay-Verified
    </Badge>
  )
}

// Every enum value from Class Diagram C1 that is shown as a status.
const STATUS_TONE: Record<string, BadgeTone> = {
  ACTIVE: 'success',
  APPROVED: 'success',
  COMPLETED: 'success',
  RESOLVED: 'success',
  ACCEPTED: 'info',
  PENDING: 'warning',
  OPEN: 'warning',
  REJECTED: 'danger',
  DECLINED: 'danger',
  SUSPENDED: 'danger',
  CANCELLED: 'neutral',
  DISMISSED: 'neutral',
  DEACTIVATED: 'neutral',
}

export function statusTone(status: string): BadgeTone {
  return STATUS_TONE[status] ?? 'neutral'
}

export function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  return (
    <Badge tone={statusTone(status)} className={className}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label ?? humanize(status)}
    </Badge>
  )
}

/** Five stars with the score, and an accessible label. */
export function Stars({ value, className }: { value: number; className?: string }) {
  const full = Math.round(value)
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm', className)} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span aria-hidden="true" className="inline-flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <svg key={n} viewBox="0 0 20 20" className={cn('size-4', n <= full ? 'text-foreground' : 'text-input')} fill="currentColor">
            <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8L10 1.5z" />
          </svg>
        ))}
      </span>
      <span className="font-medium tabular-nums">{value.toFixed(1)}</span>
    </span>
  )
}
