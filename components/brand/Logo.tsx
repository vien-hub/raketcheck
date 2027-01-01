import Image from 'next/image'
import { cn } from '@/lib/utils'
import logoMark from './logo-mark.png'

/*
  The RaketCheck logo. Every screen (landing page, sign-in pages, sidebar) uses <Logo /> or <Brand />.
  The mark is the official logo (briefcase shield with a handshake) cut from its artwork, without the words under it:
  the name is written as text next to it, so it stays sharp, readable by screen readers and spelled "RaketCheck".
  Its dark greens do not show on the dark theme, so in dark mode it sits on a white tile.
  The browser tab icon (app/icon.png) and phone icon (app/apple-icon.png) are the same mark on a white tile;
  change them together.
*/
export const APP_NAME = 'RaketCheck'
export const APP_TAGLINE = 'Verified Local Services'

/** The logo mark alone. It is 2em tall, so the text size sets its size. */
export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src={logoMark}
      // About 56 px tall at the largest use (text-[1.75rem]); 64 wide keeps the 1x/2x files small but sharp.
      width={64}
      // In the header of every page, so load it at once instead of lazily.
      loading="eager"
      alt=""
      aria-hidden="true"
      className={cn('h-[2em] w-auto shrink-0 dark:rounded-[0.35em] dark:bg-white dark:p-[0.15em]', className)}
    />
  )
}

/**
 * Logo mark plus the "RaketCheck" name. Size it with a text class (`text-2xl`).
 * `tagline` adds "Verified Local Services": 'always', or 'sm' to leave it out on phones where space is tight.
 */
export function Brand({ className, tagline }: { className?: string; tagline?: 'always' | 'sm' }) {
  return (
    <span className={cn('inline-flex items-center gap-[0.4em] text-lg whitespace-nowrap text-foreground', className)}>
      <Logo />
      <span className="flex flex-col">
        <span className="leading-none font-semibold tracking-tight">{APP_NAME}</span>
        {tagline && (
          <span
            className={cn(
              'mt-[0.25em] text-[max(9px,0.375em)] leading-none font-medium tracking-[0.04em] text-muted-foreground uppercase',
              tagline === 'sm' && 'hidden sm:block',
            )}
          >
            {APP_TAGLINE}
          </span>
        )}
      </span>
    </span>
  )
}
