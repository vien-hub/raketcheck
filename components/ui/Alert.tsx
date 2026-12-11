import { AlertTriangle, CheckCircle2, Info, XCircle, Sparkles, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const TONES: Record<string, { box: string; icon: LucideIcon }> = {
  success: { box: 'bg-success-soft text-success border-success/20', icon: CheckCircle2 },
  warning: { box: 'bg-warning-soft text-warning border-warning/20', icon: AlertTriangle },
  danger: { box: 'bg-danger-soft text-danger border-danger/20', icon: XCircle },
  info: { box: 'bg-info-soft text-info border-info/20', icon: Info },
  highlight: { box: 'bg-highlight text-highlight-foreground border-highlight-foreground/15', icon: Sparkles },
}

/** A coloured notice with an icon. Use role="alert" for errors and role="status" for confirmations. */
export function Alert({
  tone = 'info',
  title,
  children,
  className,
  ...props
}: Omit<React.ComponentProps<'div'>, 'title'> & { tone?: keyof typeof TONES; title?: React.ReactNode }) {
  const { box, icon: Icon } = TONES[tone]
  return (
    <div className={cn('flex gap-3 rounded-lg border px-3.5 py-3 text-sm', box, className)} {...props}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', '[&_a]:font-semibold [&_a]:underline')}>{children}</div>}
      </div>
    </div>
  )
}
