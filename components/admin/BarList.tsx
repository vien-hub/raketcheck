// Horizontal bars with the number written out (the bar only reinforces it). Accessible as a plain list.
export function BarList({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="flex flex-col gap-4">
      {items.map((i) => (
        <li key={i.label} className="flex flex-col gap-1.5 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate text-muted-foreground">{i.label}</span>
            <span className="font-semibold tabular-nums">{i.value}</span>
          </div>
          <span className="h-2 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-primary/70 to-primary"
              style={{ width: `${Math.max(i.value ? 3 : 0, (i.value / max) * 100)}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}
