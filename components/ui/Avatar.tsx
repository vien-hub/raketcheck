import { cn } from '@/lib/utils'

// Greyscale shades to match the black-and-white brand; a person keeps the same one.
const PALETTE = [
  'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900',
  'bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100',
  'bg-neutral-700 text-white dark:bg-neutral-300 dark:text-neutral-900',
  'bg-neutral-100 text-neutral-800 ring-1 ring-neutral-300 ring-inset dark:bg-neutral-900 dark:text-neutral-200 dark:ring-neutral-700',
]

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?'
}

/** Initials in a coloured circle. The colour is picked from the name, so a person keeps the same one. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold select-none',
        PALETTE[hash % PALETTE.length],
        className
      )}
    >
      {initials(name)}
    </span>
  )
}
