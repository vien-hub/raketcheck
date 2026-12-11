import Link from 'next/link'
import { BadgeCheck, CalendarCheck, Star } from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

const POINTS = [
  { icon: BadgeCheck, text: 'Every worker’s ID and barangay clearance is checked by the Livelihood Desk.' },
  { icon: Star, text: 'Ratings only come from completed bookings, so scores are earned.' },
  { icon: CalendarCheck, text: 'Send a request, agree on a schedule, and confirm when the job is done.' },
]

// Split layout used by login, register and password pages: brand panel on wide screens, form on the right.
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-[#0d3b26] p-10 text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -left-24 size-[28rem] rounded-full bg-emerald-400/25 blur-3xl" />
          <div className="absolute -right-24 bottom-0 size-[24rem] rounded-full bg-orange-400/20 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:22px_22px]" />
        </div>
        <Link href="/" className="relative w-fit rounded-lg text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-white/50">
          <Brand className="[&_.text-primary]:text-emerald-300" size={36} />
        </Link>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">Skilled hands you can trust, right in your barangay.</h2>
          <ul className="mt-8 flex flex-col gap-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3 text-[15px] text-white/85">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-4 text-emerald-300" aria-hidden="true" />
                </span>
                <span className="pt-1">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-sm text-white/60">Barangay livelihood formalization project</p>
      </aside>

      <main className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="rounded-lg text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 lg:invisible">
            <Brand />
          </Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
