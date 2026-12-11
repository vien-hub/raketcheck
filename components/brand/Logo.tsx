import Image from 'next/image'
import { cn } from '@/lib/utils'

/*
  ─── SWAP THE LOGO HERE ───────────────────────────────────────────────────────────────────────────────
  public/logo.svg is a placeholder. To use the real logo:
    1. Put the file in /public (for example public/logo.png). A square image with a transparent
       background works best; 256×256 or larger.
    2. Change LOGO_SRC below to its path ('/logo.png').
    3. Optional: replace app/icon.svg (the browser tab icon) with the same mark, or delete it and add
       app/icon.png.
  Every screen (landing page, sign-in pages, sidebar) uses <Logo /> or <Brand />, so nothing else changes.
  ──────────────────────────────────────────────────────────────────────────────────────────────────────
*/
export const LOGO_SRC = '/logo.svg'
export const APP_NAME = 'RaketCheck'

/** The logo mark alone. `size` is in pixels. */
export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <Image
      src={LOGO_SRC}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      priority
      unoptimized
      className={cn('shrink-0 rounded-[22%] object-contain', className)}
    />
  )
}

/** Logo mark plus the "RaketCheck" wordmark. */
export function Brand({ className, size = 32, showName = true }: { className?: string; size?: number; showName?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 font-semibold tracking-tight', className)}>
      <Logo size={size} />
      {showName ? (
        <span>
          Raket<span className="text-primary">Check</span>
        </span>
      ) : (
        <span className="sr-only">{APP_NAME}</span>
      )}
    </span>
  )
}
