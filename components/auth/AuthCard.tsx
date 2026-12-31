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
      <aside data-theme="dark" className="relative m-3 hidden overflow-hidden rounded-[1.75rem] bg-[#050505] p-10 text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(50rem_30rem_at_100%_0%,rgba(255,255,255,0.10),transparent_60%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_80%)] bg-[size:7rem_100%]" />
        </div>
        <Link href="/" className="relative w-fit rounded-lg text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-white/50">
          <Brand className="text-[1.75rem]" tagline="always" />
        </Link>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-[2.5rem] leading-[1.05] font-medium tracking-[-0.03em]">
            Skilled hands.
            <br />
            <span className="text-white/60">Verified by your barangay.</span>
          </h2>
          <ul className="stagger mt-8 flex flex-col gap-3">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3 border-t border-white/10 pt-3 text-[15px] text-white/75">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full ring-1 ring-white/20">
                  <Icon className="size-4 text-white" aria-hidden="true" />
                </span>
                <span className="pt-1">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-sm text-white/60">Barangay livelihood formalization project</p>
      </aside>

      <main className="bg-glow flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="rounded-lg text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 lg:invisible">
            <Brand className="text-2xl" tagline="always" />
          </Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 animate-fade-up flex-col justify-center py-10">
          <h1 className="text-[2rem] font-medium tracking-[-0.03em]">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
