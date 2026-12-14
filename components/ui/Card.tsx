import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card" className={cn('rounded-2xl border border-border/80 bg-card p-5 text-card-foreground shadow-soft sm:p-6', className)} {...props} />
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
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground ring-1 ring-primary/10 ring-inset">
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-base leading-6 font-semibold">{title}</h2>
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
    primary: 'bg-secondary text-secondary-foreground',
    warning: 'bg-warning-soft text-warning',
    info: 'bg-info-soft text-info',
    danger: 'bg-danger-soft text-danger',
    highlight: 'bg-highlight text-highlight-foreground',
  }[tone]
  // A faint wash of the tone colour in the corner, so a row of stats reads at a glance.
  const glowClass = {
    primary: 'bg-primary/10',
    warning: 'bg-warning/10',
    info: 'bg-info/10',
    danger: 'bg-danger/10',
    highlight: 'bg-highlight-foreground/10',
  }[tone]
  return (
    <Card className="group relative flex flex-col gap-3 overflow-hidden p-4 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
      <span aria-hidden="true" className={cn('pointer-events-none absolute -top-10 -right-10 size-28 rounded-full blur-2xl', glowClass)} />
      <div className="relative flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn('flex size-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110', toneClass)}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="relative">
        <p className="text-3xl font-bold tracking-tight tabular-nums">{value}</p>
        {hint && <p className="mt-0.5 text-[13px] text-muted-foreground">{hint}</p>}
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
    <div className="flex animate-fade-up flex-col items-center gap-2 rounded-2xl border border-dashed border-input bg-card/50 px-6 py-12 text-center">
      <span className="relative mb-1 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary to-muted text-secondary-foreground ring-1 ring-primary/10 ring-inset">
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
