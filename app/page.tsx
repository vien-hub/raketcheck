import { existsSync } from 'node:fs'
import path from 'node:path'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarCheck, FileCheck2, IdCard, Search, ShieldCheck, Star, Users } from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { buttonClass, ThemeToggle } from '@/components/ui'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

/*
  ─── HERO PHOTO ──────────────────────────────────────────────────────────────────────────────────────
  Put a wide photo at public/hero.jpg (for example local workers on the job, 2400px wide or more) and the
  hero shows it in greyscale behind a dark overlay. Without it, the hero falls back to a plain black backdrop.
  ──────────────────────────────────────────────────────────────────────────────────────────────────────
*/
const HERO_SRC = '/hero.jpg'
const hasHeroPhoto = existsSync(path.join(process.cwd(), 'public', HERO_SRC))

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

const CHECKS = ['Government ID reviewed', 'Barangay clearance reviewed', 'Profile and portfolio checked', 'Resident reports reviewed by admins']

// Public landing page. Signed-in users are sent to their module by the proxy.
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex-1">
        {/* Hero: always dark (data-theme="dark" applies the dark tokens to this section only) */}
        <section data-theme="dark" className="relative isolate flex min-h-[92svh] flex-col overflow-hidden bg-[#050505] text-foreground">
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            {hasHeroPhoto ? (
              <Image src={HERO_SRC} alt="" fill priority sizes="100vw" className="object-cover grayscale" />
            ) : (
              <>
                <div className="absolute inset-0 bg-[radial-gradient(70rem_40rem_at_85%_10%,rgba(255,255,255,0.10),transparent_60%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] bg-[size:9rem_100%]" />
              </>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/70 to-transparent" />
          </div>

          <header className="relative z-10">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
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
                <Link href="/register" className={buttonClass('primary', 'px-5')}>
                  Get started
                </Link>
              </nav>
            </div>
          </header>

          <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pt-10 pb-20 sm:px-8 sm:pb-28">
            <div className="max-w-3xl animate-fade-up">
              <h1 className="text-[2.75rem] leading-[1.02] font-medium tracking-[-0.035em] text-balance sm:text-7xl">
                Skilled hands.
                <br />
                <span className="text-white/60">Verified by your barangay.</span>
              </h1>
              <p className="mt-7 max-w-[52ch] text-base leading-relaxed text-white/70 sm:text-lg">
                Find plumbers, electricians, carpenters and more, checked by the Livelihood Desk and rated by real neighbors
                after real jobs.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/register" className={buttonClass('primary', 'group px-7', 'lg')}>
                  Find a worker
                  <ArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a href="#how-it-works" className={buttonClass('ghost', 'bg-white/12 px-7 text-white backdrop-blur-md hover:bg-white/20 hover:text-white', 'lg')}>
                  See how it works
                </a>
              </div>
            </div>
            <ul className="mt-16 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60">
              {TRUST.map(({ icon: Icon, text }) => (
                <li key={text} className="inline-flex items-center gap-2">
                  <Icon className="size-4 text-white/80" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Verification, the core promise */}
        <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Barangay-Verified</p>
              <h2 className="mt-3 text-4xl leading-[1.05] font-medium tracking-[-0.03em] sm:text-5xl">Checked before they are listed.</h2>
            </div>
            <p className="max-w-[56ch] text-lg text-muted-foreground lg:justify-self-end">
              The Livelihood Desk reviews every worker’s government ID and barangay clearance. Only approved workers appear in the
              directory, so you know who is coming to your door.
            </p>
          </div>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {CHECKS.map((t, i) => (
              <li key={t} className="flex flex-col justify-between gap-10 bg-card p-6">
                <span className="text-sm text-muted-foreground tabular-nums">0{i + 1}</span>
                <span className="flex items-start gap-2.5 text-[15px] font-medium">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {t}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border bg-card p-8">
              <Star className="size-5" aria-hidden="true" />
              <h3 className="mt-6 text-xl font-medium">Honest ratings</h3>
              <p className="mt-2 text-muted-foreground">
                Only residents who completed a booking can rate, so a worker’s reliability score is earned job by job.
              </p>
            </div>
            <div className="rounded-3xl border bg-card p-8">
              <CalendarCheck className="size-5" aria-hidden="true" />
              <h3 className="mt-6 text-xl font-medium">Simple booking</h3>
              <p className="mt-2 text-muted-foreground">Describe the job, pick a time, and track it from request to completion in one place.</p>
            </div>
          </div>
        </section>

        {/* Trades */}
        <section className="border-y bg-card">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Trades</p>
                <h2 className="mt-3 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Help for every kind of raket.</h2>
              </div>
              <Link href="/register" className={buttonClass('outline', 'group')}>
                Sign up to browse
                <ArrowUpRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
            <ul className="mt-12 grid border-t sm:grid-cols-2 lg:grid-cols-5">
              {TRADE_CATEGORIES.map((t) => (
                <li key={t} className="group flex items-center gap-4 border-b py-6 sm:pr-6 lg:flex-col lg:items-start lg:border-b-0 lg:py-8">
                  <span className="flex size-11 items-center justify-center rounded-full border transition-colors duration-300 group-hover:bg-foreground group-hover:text-background">
                    <TradeIcon trade={t} className="size-5" />
                  </span>
                  <span className="text-[15px] font-medium">{TRADE_LABEL[t]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-24 sm:px-8 sm:py-32">
          <p className="text-sm font-medium text-muted-foreground">How it works</p>
          <h2 className="mt-3 max-w-[18ch] text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Three steps to a job well done.</h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="border-t border-foreground pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground tabular-nums">Step {i + 1}</span>
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-8 text-2xl font-medium">{title}</h3>
                <p className="mt-2 max-w-[34ch] text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Call to action: inverted panel (black in light mode, white in dark mode) */}
        <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-foreground px-8 py-14 text-background sm:px-14 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">Are you a skilled worker?</h2>
              <p className="mt-3 max-w-[52ch] opacity-70">Get Barangay-Verified, build your portfolio, and let neighbors find you.</p>
            </div>
            <Link href="/register" className={buttonClass('primary', 'bg-background px-7 text-foreground hover:bg-background/90', 'lg')}>
              <Users aria-hidden="true" />
              Join as a worker
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <Brand className="text-foreground" size={24} />
          <p>Community-verified skilled workers directory for barangay livelihood.</p>
        </div>
      </footer>
    </div>
  )
}
