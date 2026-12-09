import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-sm", className)} {...props} />;
}

// Title row at the top of a card; `action` is the optional right-hand link or button.
export function CardHeader({ title, action, className }: { title: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex items-center justify-between gap-3", className)}>
      <h2 className="text-base font-semibold">{title}</h2>
      {action}
    </div>
  );
}

// Figure with a label: muted label, large tabular number, optional hint.
export function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-[13px] font-medium text-muted">{label}</p>
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="text-[13px] text-muted">{hint}</p>}
    </Card>
  );
}

// Quiet empty state: what is missing, then what happens next.
export function EmptyState({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-1 rounded-2xl border border-dashed border-field-border/50 px-5 py-8">
      <p className="text-sm font-semibold">{title}</p>
      {children && <div className="max-w-[60ch] text-sm text-muted">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function CouldNotLoad({ what }: { what: string }) {
  return (
    <div role="alert">
      <EmptyState title={`We could not load ${what}`}>Reload the page. If it keeps happening, come back in a few minutes.</EmptyState>
    </div>
  );
}
