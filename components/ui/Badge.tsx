import { cn } from "@/lib/utils";
import { humanize } from "@/lib/domain/enums";

// Small status tag. The word is always there; colour only reinforces it.
const tones = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-neutral-soft text-neutral",
  accent: "bg-accent text-accent-foreground",
} as const;

export type BadgeTone = keyof typeof tones;

export function Badge({ className, tone = "neutral", ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium whitespace-nowrap", tones[tone], className)}
      {...props}
    />
  );
}

// Every enum value from Class Diagram C1 that is shown as a status.
const STATUS_TONE: Record<string, BadgeTone> = {
  ACTIVE: "success",
  APPROVED: "success",
  COMPLETED: "success",
  RESOLVED: "success",
  ACCEPTED: "info",
  PENDING: "warning",
  OPEN: "warning",
  REJECTED: "danger",
  DECLINED: "danger",
  SUSPENDED: "danger",
  CANCELLED: "neutral",
  DISMISSED: "neutral",
  DEACTIVATED: "neutral",
};

export function statusTone(status: string): BadgeTone {
  return STATUS_TONE[status] ?? "neutral";
}

export function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  return (
    <Badge tone={statusTone(status)} className={className}>
      {label ?? humanize(status)}
    </Badge>
  );
}

/** "★★★★☆ 4.2" style score with an accessible label. */
export function Stars({ value, className }: { value: number; className?: string }) {
  const full = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span aria-hidden="true" className="text-accent-foreground">
        {"★".repeat(full)}
        <span className="text-field-border">{"★".repeat(5 - full)}</span>
      </span>
      <span className="tabular-nums text-muted">{value.toFixed(1)}</span>
    </span>
  );
}
