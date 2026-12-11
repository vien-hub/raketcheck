import Link from 'next/link'
import { ArrowRight, BadgeCheck, CalendarCheck, FileCheck2, MapPin, Search, ShieldCheck, Star, Users } from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { Avatar, buttonClass, ThemeToggle } from '@/components/ui'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Barangay-Verified',
    text: 'The Livelihood Desk checks every worker’s government ID and barangay clearance before they are listed.',
  },
  {
    icon: Star,
    title: 'Honest ratings',
    text: 'Only residents who completed a booking can rate, so a worker’s reliability score is earned job by job.',
  },
  {
    icon: CalendarCheck,
    title: 'Simple booking',
    text: 'Describe the job, pick a time, and track it from request to completion in one place.',
  },
]

const STEPS = [
  { icon: Search, title: 'Search', text: 'Filter by trade, service and purok to find someone nearby.' },
  { icon: FileCheck2, title: 'Request', text: 'Send a booking request with what you need and when.' },
  { icon: BadgeCheck, title: 'Confirm and rate', text: 'Confirm the job is done, then leave a rating for the next neighbor.' },
]

// Public landing page. Signed-in users are sent to their module by the proxy.
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-transparent bg-background/80 backdrop-blur-md supports-[backdrop-filter]:border-border/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="rounded-lg text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
            <Brand />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <Link href="/login" className={buttonClass('ghost', 'hidden sm:inline-flex')}>
              Sign in
            </Link>
            <Link href="/register" className={buttonClass('primary')}>
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--secondary),transparent)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)] bg-[size:44px_44px] opacity-60" />
          </div>
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-16 pb-20 sm:pt-24 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-[13px] font-medium text-muted-foreground shadow-xs">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Community-verified skilled workers
              </p>
              <h1 className="mt-6 max-w-[16ch] text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-6xl">
                Find a <span className="text-primary">barangay-verified</span> worker near you.
              </h1>
              <p className="mt-6 max-w-[56ch] text-base text-muted-foreground sm:text-lg">
                RaketCheck connects residents with plumbers, electricians, carpenters and more, all checked by the
                Livelihood Desk and rated by real neighbors after real jobs.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/register" className={buttonClass('primary', undefined, 'lg')}>
                  Create a free account
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link href="/login" className={buttonClass('outline', undefined, 'lg')}>
                  I already have one
                </Link>
              </div>
            </div>

            {/* Product preview: a sample worker card */}
            <div aria-hidden="true" className="relative mx-auto w-full max-w-sm lg:mx-0 lg:justify-self-end">
              <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/20 via-transparent to-orange-400/20 blur-2xl" />
              <div className="rotate-[-2deg] rounded-2xl border bg-card p-5 shadow-xl shadow-black/5">
                <div className="flex items-start gap-3">
                  <Avatar name="Mario Santos" className="size-12 text-base" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">Mario Santos</p>
                    <p className="flex items-center gap-1 text-[13px] text-muted-foreground">
                      <MapPin className="size-3.5" /> Purok 3 · Plumbing
                    </p>
                  </div>
                  <span className="inline-flex h-6 items-center gap-1 rounded-full bg-success-soft px-2 text-xs font-medium text-success">
                    <BadgeCheck className="size-3.5" /> Verified
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-1 text-amber-500">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="size-4 fill-current" />
                  ))}
                  <span className="ml-1 text-sm font-medium text-foreground">4.9</span>
                  <span className="text-sm text-muted-foreground">· 38 jobs</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {['Leak repair', 'Pipe install', 'Faucets'].map((s) => (
                    <span key={s} className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-5 rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground">
                  Send booking request
                </div>
              </div>
              <div className="absolute -bottom-6 -left-4 flex rotate-[3deg] items-center gap-2.5 rounded-xl border bg-card px-3.5 py-2.5 shadow-lg shadow-black/5 sm:-left-10">
                <span className="flex size-8 items-center justify-center rounded-full bg-success-soft text-success">
                  <CalendarCheck className="size-4" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold">Booking accepted</p>
                  <p className="text-xs text-muted-foreground">Sat, 9:00 AM</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-y bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-semibold">{title}</h2>
                <p className="mt-1.5 text-[15px] text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Trades */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">Help for every kind of raket</h2>
            <p className="mt-3 text-muted-foreground">Browse workers in five everyday trades.</p>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {TRADE_CATEGORIES.map((t) => (
              <li key={t} className="group flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs transition-colors hover:border-primary/40 lg:flex-col lg:items-start lg:p-5">
                <span className="flex size-10 items-center justify-center rounded-lg bg-highlight text-highlight-foreground">
                  <TradeIcon trade={t} className="size-5" />
                </span>
                <span className="text-sm font-medium">{TRADE_LABEL[t]}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <h2 className="text-3xl font-semibold tracking-tight">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-xl border bg-card p-6 shadow-xs">
                <span className="absolute top-5 right-5 text-5xl font-semibold text-muted tabular-nums" aria-hidden="true">
                  {i + 1}
                </span>
                <Icon className="size-6 text-primary" aria-hidden="true" />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Call to action */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="relative overflow-hidden rounded-2xl bg-[#0d3b26] px-8 py-12 text-white sm:px-12">
            <div aria-hidden="true" className="absolute -top-20 -right-20 size-72 rounded-full bg-emerald-400/25 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Are you a skilled worker?</h2>
                <p className="mt-2 max-w-[52ch] text-white/75">
                  Get Barangay-Verified, build your portfolio, and let neighbors find you.
                </p>
              </div>
              <Link href="/register" className={buttonClass('primary', 'bg-white text-[#0d3b26] shadow-none hover:bg-white/90', 'lg')}>
                <Users aria-hidden="true" />
                Join as a worker
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <Brand className="text-foreground" size={24} />
          <p>Community-verified skilled workers directory for barangay livelihood.</p>
        </div>
      </footer>
    </div>
  )
}
