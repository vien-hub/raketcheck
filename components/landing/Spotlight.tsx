'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * A soft light that follows the pointer across its parent (the landing hero). It only moves when the visitor
 * moves the mouse, never on its own, and does nothing on touch screens.
 * The parent needs `position: relative`.
 */
export function Spotlight({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const parent = el?.parentElement
    if (!el || !parent || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = parent.getBoundingClientRect()
        el.style.setProperty('--x', `${e.clientX - r.left}px`)
        el.style.setProperty('--y', `${e.clientY - r.top}px`)
        el.style.opacity = '1'
      })
    }
    const onLeave = () => {
      el.style.opacity = '0'
    }
    parent.addEventListener('pointermove', onMove)
    parent.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      parent.removeEventListener('pointermove', onMove)
      parent.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500',
        'bg-[radial-gradient(36rem_circle_at_var(--x)_var(--y),rgba(198,241,53,0.35),rgba(198,241,53,0.1)_40%,transparent_70%)]',
        'dark:bg-[radial-gradient(36rem_circle_at_var(--x)_var(--y),rgba(198,241,53,0.13),rgba(255,255,255,0.05)_40%,transparent_70%)]',
        className
      )}
    />
  )
}
