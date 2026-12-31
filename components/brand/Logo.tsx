import { cn } from '@/lib/utils'

/*
  The RaketCheck logo. Every screen (landing page, sign-in pages, sidebar) uses <Logo /> or <Brand />.
  The mark is inline SVG so it follows the theme: the shield is always the brand lime, and the R-check uses
  `foreground` (black in light mode, white in dark mode and in sections with data-theme="dark").
  The browser tab icon (app/icon.svg) and phone icon (app/apple-icon.png) use the same shapes; change them together.
*/
export const APP_NAME = 'RaketCheck'
export const APP_TAGLINE = 'Verified Local Services'

/** The logo mark alone. It is 2em tall, so the text size sets its size. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="83 96 920 973" aria-hidden="true" className={cn('h-[2em] w-auto shrink-0', className)}>
      <g className="fill-brand">
        <path d="M475 96 868 198V374L783 456V265L475 185 168 265V662C168 712 188 762 222 796V911C146 858 83 772 83 662V198Z" />
        <path d="M868 632C872 768 806 860 700 930L475 1069 401 1028V932L475 973 640 874C700 838 740 794 764 740Z" />
      </g>
      <path
        className="fill-foreground"
        d="M267 300H520C614 300 687 376 687 470C687 545 640 607 571 628L627 682 1003 309V433L632 799Q625 806 618 799L382 556H517C565 556 599 518 599 471C599 424 565 387 517 387H354V1001L267 943Z"
      />
    </svg>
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
