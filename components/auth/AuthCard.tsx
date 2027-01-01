import Link from 'next/link'
import { Check } from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

const POINTS = [
  'Every worker’s ID and barangay clearance is checked by the Livelihood Desk.',
  'Ratings only come from completed bookings, so scores are earned.',
  'Send a request, agree on a schedule, and confirm when the job is done.',
]

// Split layout used by login, register and password pages: dark brand panel on wide screens, form on the right.
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-12">
      <aside data-theme="dark" className="hidden border-r bg-[#080808] text-white lg:col-span-5 lg:block">
        <div className="sticky top-0 flex h-dvh flex-col justify-between gap-10 overflow-y-auto p-10 xl:p-14">
          <Link href="/" className="w-fit rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Brand className="text-[1.75rem]" tagline="always" />
          </Link>
          <div className="max-w-md">
            <p className="font-display text-4xl leading-[1.1] font-extrabold tracking-tight xl:text-5xl">
              Skilled hands. <span className="text-brand">Verified by your barangay.</span>
            </p>
            <ul className="mt-10 flex flex-col gap-5">
              {POINTS.map((text) => (
                <li key={text} className="flex gap-3.5 leading-relaxed">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-muted-foreground">Barangay livelihood formalization project</p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-col bg-background lg:col-span-7">
        <div className="flex items-center justify-between px-6 pt-5">
          <Link href="/" className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring lg:invisible">
            <Brand className="text-2xl" tagline="always" />
          </Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
