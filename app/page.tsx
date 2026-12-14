import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  FileCheck2,
  IdCard,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { Avatar, buttonClass, ThemeToggle } from '@/components/ui'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

const STEPS = [
  { icon: Search, title: 'Search', text: 'Filter by trade, service and purok to find someone nearby.' },
  { icon: FileCheck2, title: 'Request', text: 'Send a booking request with what you need and when.' },
  { icon: BadgeCheck, title: 'Confirm and rate', text: 'Confirm the job is done, then leave a rating for the next neighbor.' },
]

const TRUST = [
  { icon: IdCard, text: 'Government ID checked' },
  { icon: ShieldCheck, text: 'Barangay clearance on file' },
  { icon: Star, text: 'Ratings from real jobs only' },
]

// Public landing page. Signed-in users are sent to their module by the proxy.
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="glass sticky top-0 z-30 border-b border-border/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="rounded-lg text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
            <Brand />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <a href="#how-it-works" className={buttonClass('ghost', 'hidden md:inline-flex')}>
              How it works
            </a>
            <ThemeToggle />
            <Link href="/login" className={buttonClass('ghost', 'hidden sm:inline-flex')}>
              Sign in
            </Link>
            <Link href="/register" className={buttonClass('primary', 'rounded-full px-5')}>
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-48 left-1/2 h-[40rem] w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
            <div className="absolute top-40 -right-40 size-[28rem] rounded-full bg-orange-400/10 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)] bg-[size:22px_22px]" />
          </div>
          <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pt-16 pb-24 sm:pt-24 lg:grid-cols-[1.1fr_0.9fr] lg:pb-32">
            <div className="animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border bg-card/80 py-1 pr-3 pl-1 text-[13px] font-medium text-muted-foreground shadow-soft">
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">
                  <Sparkles className="size-3" aria-hidden="true" />
                  For barangays
                </span>
                Community-verified skilled workers
              </p>
              <h1 className="mt-7 max-w-[15ch] text-[2.6rem] leading-[1.04] font-extrabold tracking-tight text-balance sm:text-[4rem]">
                Find a <span className="text-gradient">barangay-verified</span> worker near you.
              </h1>
              <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                RaketCheck connects residents with plumbers, electricians, carpenters and more, all checked by the
                Livelihood Desk and rated by real neighbors after real jobs.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/register" className={buttonClass('primary', 'group rounded-full px-7', 'lg')}>
                  Create a free account
                  <ArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link href="/login" className={buttonClass('outline', 'rounded-full px-7', 'lg')}>
                  I already have one
                </Link>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
                {TRUST.map(({ icon: Icon, text }) => (
                  <li key={text} className="inline-flex items-center gap-2">
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>

            {/* Product preview: a sample worker card */}
            <div aria-hidden="true" className="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:150ms] lg:mx-0 lg:justify-self-end">
              <div className="absolute -inset-8 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/25 via-transparent to-orange-400/25 blur-3xl" />
              <div className="animate-float rounded-3xl border bg-card/95 p-5 shadow-float backdrop-blur">
                <div className="-mx-5 -mt-5 mb-4 h-20 rounded-t-3xl bg-gradient-to-br from-primary/90 via-emerald-500/80 to-teal-400/70" />
                <div className="-mt-12 flex items-end gap-3">
                  <Avatar name="Mario Santos" className="size-16 text-lg ring-4 ring-card" />
                  <span className="mb-1 ml-auto inline-flex h-6 items-center gap-1 rounded-full bg-success-soft px-2 text-xs font-medium text-success">
                    <BadgeCheck className="size-3.5" /> Verified
                  </span>
                </div>
                <p className="mt-3 font-display text-lg font-bold">Mario Santos</p>
                <p className="flex items-center gap-1 text-[13px] text-muted-foreground">
                  <MapPin className="size-3.5" /> Purok 3 · Plumbing
                </p>
                <div className="mt-4 flex items-center gap-1 text-amber-500">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="size-4 fill-current" />
                  ))}
                  <span className="ml-1 text-sm font-semibold text-foreground">4.9</span>
                  <span className="text-sm text-muted-foreground">· 38 jobs</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {['Leak repair', 'Pipe install', 'Faucets'].map((s) => (
                    <span key={s} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-5 rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground shadow-[0_8px_20px_-8px_var(--primary)]">
                  Send booking request
                </div>
              </div>
              <div className="absolute -bottom-8 -left-4 flex animate-float items-center gap-2.5 rounded-2xl border bg-card/95 px-3.5 py-2.5 shadow-lift backdrop-blur [animation-delay:-3s] sm:-left-12">
                <span className="flex size-9 items-center justify-center rounded-xl bg-success-soft text-success">
                  <CalendarCheck className="size-4" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold">Booking accepted</p>
                  <p className="text-xs text-muted-foreground">Sat, 9:00 AM</p>
                </div>
              </div>
              <div className="absolute -top-7 -right-4 hidden animate-float items-center gap-2 rounded-2xl border bg-card/95 px-3 py-2 shadow-lift backdrop-blur [animation-delay:-1.5s] sm:flex sm:-right-10">
                <span className="flex size-7 items-center justify-center rounded-lg bg-highlight text-highlight-foreground">
                  <MessageSquareText className="size-3.5" />
                </span>
                <p className="text-xs font-medium">“Fast and tidy work!”</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features, bento layout */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="grid gap-4 md:grid-cols-3 md:grid-rows-2">
            <div className="relative overflow-hidden rounded-3xl border bg-card p-8 shadow-soft md:col-span-2 md:row-span-2">
              <div aria-hidden="true" className="absolute -right-16 -bottom-16 size-72 rounded-full bg-primary/10 blur-3xl" />
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_10px_24px_-10px_var(--primary)]">
                <ShieldCheck className="size-6" aria-hidden="true" />
              </span>
              <h2 className="mt-6 text-2xl font-bold sm:text-3xl">Barangay-Verified, before they are listed</h2>
              <p className="mt-3 max-w-[48ch] text-muted-foreground">
                The Livelihood Desk checks every worker’s government ID and barangay clearance. Only approved workers appear in
                the directory, so you know who is coming to your door.
              </p>
              <ul className="relative mt-8 grid gap-3 sm:grid-cols-2">
                {['Government ID reviewed', 'Barangay clearance reviewed', 'Profile and portfolio checked', 'Resident reports reviewed by admins'].map(
                  (t) => (
                    <li key={t} className="flex items-center gap-2.5 rounded-xl border bg-background/60 px-3.5 py-3 text-sm">
                      <BadgeCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      {t}
                    </li>
                  )
                )}
              </ul>
            </div>
            <div className="group rounded-3xl border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-warning-soft text-warning">
                <Star className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-lg font-bold">Honest ratings</h2>
              <p className="mt-1.5 text-[15px] text-muted-foreground">
                Only residents who completed a booking can rate, so a worker’s reliability score is earned job by job.
              </p>
            </div>
            <div className="group rounded-3xl border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-info-soft text-info">
                <CalendarCheck className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-lg font-bold">Simple booking</h2>
              <p className="mt-1.5 text-[15px] text-muted-foreground">
                Describe the job, pick a time, and track it from request to completion in one place.
              </p>
            </div>
          </div>
        </section>

        {/* Trades */}
        <section className="border-y bg-card/50">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-primary">Trades</p>
                <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Help for every kind of raket</h2>
                <p className="mt-3 text-muted-foreground">Browse workers in five everyday trades.</p>
              </div>
              <Link href="/register" className={buttonClass('outline', 'group rounded-full')}>
                Sign up to browse
                <ArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {TRADE_CATEGORIES.map((t) => (
                <li
                  key={t}
                  className="group flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift lg:flex-col lg:items-start lg:p-5"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-highlight text-highlight-foreground transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <TradeIcon trade={t} className="size-5" />
                  </span>
                  <span className="text-sm font-semibold">{TRADE_LABEL[t]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Three steps to a job well done</h2>
          </div>
          <div className="relative mt-14">
          <div aria-hidden="true" className="absolute top-7 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent md:block" />
          <ol className="relative grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex flex-col items-center text-center">
                <span className="relative flex size-14 items-center justify-center rounded-2xl border bg-card text-primary shadow-lift">
                  <Icon className="size-6" aria-hidden="true" />
                  <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground tabular-nums">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-1.5 max-w-[30ch] text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
          </div>
        </section>

        {/* Call to action */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0d3b26] via-[#0f4a30] to-[#0b2e1e] px-8 py-14 text-white shadow-float sm:px-14">
            <div aria-hidden="true" className="absolute -top-24 -right-24 size-80 rounded-full bg-emerald-400/30 blur-3xl" />
            <div aria-hidden="true" className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-orange-400/20 blur-3xl" />
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:22px_22px]" />
            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div>
                <h2 className="text-3xl font-bold sm:text-4xl">Are you a skilled worker?</h2>
                <p className="mt-3 max-w-[52ch] text-white/75">Get Barangay-Verified, build your portfolio, and let neighbors find you.</p>
              </div>
              <Link href="/register" className={buttonClass('primary', 'rounded-full bg-white px-7 text-[#0d3b26] shadow-none hover:bg-white/90 hover:shadow-none', 'lg')}>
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
