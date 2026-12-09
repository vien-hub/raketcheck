// Wordmark used on the auth pages and in the sidebar.
export function Brand({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className}`}>
      <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
        R✓
      </span>
      <span>
        Raket<span className="text-primary">Check</span>
      </span>
    </span>
  )
}
