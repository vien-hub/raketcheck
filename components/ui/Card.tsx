import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card" className={cn('rounded-xl border bg-card p-5 text-card-foreground shadow-soft sm:p-6', className)} {...props} />
}

// Title row at the top of a card; `action` is the optional right-hand link or button.
export function CardHeader({
  title,
  description,
  action,
  icon: Icon,
  className,
}: {
  title: string
  description?: string
  action?: React.ReactNode
  icon?: LucideIcon
  className?: string
}) {
  return (
    <div className={cn('mb-5 flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-secondary text-secondary-foreground">
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-lg leading-7 font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

// Figure with a label: muted label, large tabular number, optional hint and icon.
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'primary',
}: {
  label: string
  value: React.ReactNode
  hint?: string
  icon?: LucideIcon
  tone?: 'primary' | 'warning' | 'info' | 'danger' | 'highlight'
}) {
  const toneClass = {
    primary: 'border-success-line bg-success-soft text-success',
    warning: 'border-warning-line bg-warning-soft text-warning',
    info: 'border-info-line bg-info-soft text-info',
    danger: 'border-danger-line bg-danger-soft text-danger',
    highlight: 'bg-highlight text-highlight-foreground',
  }[tone]
  return (
    <Card className="flex flex-col gap-4 p-5 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg border', toneClass)}>
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        )}
      </div>
      <div>
        <p className="font-display text-3xl leading-none font-bold tracking-tight tabular-nums">{value}</p>
        {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </Card>
  )
}

// Quiet empty state: what is missing, then what happens next.
export function EmptyState({
  title,
  children,
  action,
  icon: Icon = Inbox,
}: {
  title: string
  children?: React.ReactNode
  action?: React.ReactNode
  icon?: LucideIcon
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-input bg-card px-6 py-12 text-center">
      <span className="mb-1 flex size-12 items-center justify-center rounded-lg border bg-muted text-foreground">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold">{title}</p>
      {children && <div className="max-w-[50ch] text-sm text-muted-foreground">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export function CouldNotLoad({ what }: { what: string }) {
  return (
    <div role="alert">
      <EmptyState title={`We could not load ${what}`}>Reload the page. If it keeps happening, come back in a few minutes.</EmptyState>
    </div>
  )
}
