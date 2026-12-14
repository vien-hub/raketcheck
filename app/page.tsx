import { existsSync } from 'node:fs'
import path from 'node:path'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  Home,
  IdCard,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { HowItWorksDemo } from '@/components/landing/HowItWorksDemo'
import { Reveal } from '@/components/landing/Reveal'
import { Spotlight } from '@/components/landing/Spotlight'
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

// Searches go straight to the directory. Signed-out visitors are asked to sign in first and then land on
// these same results (the proxy remembers the page in ?next=).
const DIRECTORY = '/resident/directory'
const tradeHref = (trade: string) => `${DIRECTORY}?trade=${trade}`

// Short names for the quick links under the hero search.
const TRADE_SHORT: Record<(typeof TRADE_CATEGORIES)[number], string> = {
  PLUMBING_WATERWORKS: 'Plumbing',
  ELECTRICAL_APPLIANCE_REPAIR: 'Electrical',
  CARPENTRY_MASONRY: 'Carpentry',
  HOUSEHOLD_UTILITY_HELP: 'Household help',
  MOTORCYCLE_BIKE_REPAIR: 'Motorcycle repair',
}

// Example services shown when a trade tile is hovered or focused.
const TRADE_EXAMPLES: Record<(typeof TRADE_CATEGORIES)[number], string> = {
  PLUMBING_WATERWORKS: 'Leak repair, faucets, pipes, declogging',
  ELECTRICAL_APPLIANCE_REPAIR: 'Wiring, aircon cleaning, fans, outlets',
  CARPENTRY_MASONRY: 'Cabinets, roofing, tiling, small builds',
  HOUSEHOLD_UTILITY_HELP: 'Cleaning, laundry, errands, event help',
  MOTORCYCLE_BIKE_REPAIR: 'Change oil, brakes, flat tires',
}

const TRUST = [
  { icon: IdCard, text: 'Government ID checked' },
  { icon: ShieldCheck, text: 'Barangay clearance on file' },
  { icon: Star, text: 'Ratings from real jobs only' },
]

const CHECKS = ['Government ID reviewed', 'Barangay clearance reviewed', 'Profile and portfolio checked', 'Resident reports reviewed by admins']

const PATHS = [
  {
    icon: Home,
    who: 'For residents',
    title: 'Get it fixed by someone the barangay trusts.',
    points: ['Search by trade and purok', 'See rates, portfolio and ratings', 'Book, track and confirm in one place'],
    cta: 'Find a worker',
    href: '/register',
  },
  {
    icon: Wrench,
    who: 'For skilled workers',
    title: 'Turn your skills into steady raket.',
    points: ['Free listing in the barangay directory', 'Get the Barangay-Verified badge', 'Build a reliability score job by job'],
    cta: 'Join as a worker',
    href: '/register?role=SKILLED_WORKER',
  },
]

const FAQ = [
  {
    q: 'Is RaketCheck free?',
    a: 'Yes, for residents and workers. RaketCheck does not handle payment: workers list their rates on their profile, and you pay the worker directly for the job.',
  },
  {
    q: 'How are workers verified?',
    a: 'Workers upload a government ID and a barangay clearance. The Livelihood Desk reviews both and approves the worker before they appear in the directory.',
  },
  {
    q: 'Can anyone leave a rating?',
    a: 'No. Only a resident who booked the worker and confirmed the job as completed can rate it, so every score comes from a real job.',
  },
  {
    q: 'What if something goes wrong?',
    a: 'Report the worker’s profile or a review from the app. Barangay administrators review every report and can suspend an account.',
  },
  {
    q: 'I am a worker. How do I get listed?',
    a: 'Create a free account as a skilled worker, fill in your profile and portfolio, then upload your ID and barangay clearance under Verification. You are listed once the Livelihood Desk approves you.',
  },
]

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
          <Spotlight className="-z-10" />

          <header className="relative z-10">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
              <Link href="/" className="rounded-lg text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
                <Brand />
              </Link>
              <nav className="flex items-center gap-1 sm:gap-2">
                <a href="#how-it-works" className={buttonClass('ghost', 'hidden md:inline-flex')}>
                  How it works
                </a>
                <a href="#faq" className={buttonClass('ghost', 'hidden md:inline-flex')}>
                  FAQ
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

          <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pt-6 pb-16 sm:px-8 sm:pb-24">
            <div className="max-w-3xl animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[13px] text-white/80 backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-brand shadow-[0_0_10px_var(--brand)]" aria-hidden="true" />
                May sira sa bahay? May RaketCheck.
              </p>
              <h1 className="mt-6 text-[2.75rem] leading-[1.02] font-medium tracking-[-0.035em] text-balance sm:text-7xl">
                Skilled hands<span className="text-brand">.</span>
                <br />
                <span className="text-white/60">Verified by your barangay.</span>
              </h1>
              <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-white/70 sm:text-lg">
                Find a plumber, electrician, carpenter and more in your purok. Every worker is checked by the Livelihood Desk and
                rated by neighbors after real jobs.
              </p>

              {/* Search: the fastest way in */}
              <form
                action={DIRECTORY}
                role="search"
                aria-label="Find a worker"
                className="mt-9 grid gap-2 rounded-3xl border border-white/15 bg-white/[0.07] p-2 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 focus-within:border-brand/60 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--brand)_18%,transparent)] sm:grid-cols-[1.3fr_1fr_auto] sm:rounded-full"
              >
                <label className="relative flex items-center">
                  <span className="sr-only">What do you need?</span>
                  <Wrench className="pointer-events-none absolute left-4 size-4 text-white/60" aria-hidden="true" />
                  <select
                    name="trade"
                    defaultValue=""
                    className="h-12 w-full appearance-none rounded-full bg-transparent pr-4 pl-11 text-[15px] text-white outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-white/40 [&>option]:bg-neutral-900"
                  >
                    <option value="">What do you need? (any trade)</option>
                    {TRADE_CATEGORIES.map((t) => (
                      <option key={t} value={t}>
                        {TRADE_LABEL[t]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="relative flex items-center sm:border-l sm:border-white/15">
                  <span className="sr-only">Your purok or zone</span>
                  <MapPin className="pointer-events-none absolute left-4 size-4 text-white/60" aria-hidden="true" />
                  <input
                    name="purok"
                    placeholder="Your purok, e.g. Purok 3"
                    className="h-12 w-full rounded-full bg-transparent pr-4 pl-11 text-[15px] text-white outline-none placeholder:text-white/50 hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-white/40"
                  />
                </label>
                <button className={buttonClass('primary', 'h-12 bg-brand px-7 text-[15px] font-semibold text-brand-foreground hover:bg-brand hover:brightness-110')}>
                  <Search aria-hidden="true" />
                  Search
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
                <span className="mr-1 text-white/50">Popular:</span>
                {TRADE_CATEGORIES.map((t) => (
                  <Link
                    key={t}
                    href={tradeHref(t)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 text-white/80 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-brand hover:text-brand focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    <TradeIcon trade={t} className="size-3.5" />
                    {TRADE_SHORT[t]}
                  </Link>
                ))}
              </div>

              <p className="mt-8 text-sm text-white/60">
                Offering a service?{' '}
                <Link href="/register?role=SKILLED_WORKER" className="group inline-flex items-center gap-1 font-medium text-white underline-offset-4 hover:underline">
                  Join as a worker, it’s free
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </p>
            </div>
            <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60">
              {TRUST.map(({ icon: Icon, text }) => (
                <li key={text} className="inline-flex items-center gap-2">
                  <Icon className="size-4 text-white/80" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Two clear paths: resident or worker */}
        <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
          <Reveal>
            <p className="text-sm font-medium text-muted-foreground">Who it’s for</p>
            <h2 className="mt-3 max-w-[20ch] text-4xl leading-[1.05] font-medium tracking-[-0.03em] sm:text-5xl">One app for the whole barangay.</h2>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {PATHS.map(({ icon: Icon, who, title, points, cta, href }, i) => (
              <Link
                key={who}
                href={href}
                className={
                  'group flex flex-col rounded-3xl border p-8 transition-all duration-300 outline-none hover:-translate-y-1 hover:shadow-lift focus-visible:ring-[3px] focus-visible:ring-ring/40 sm:p-10 ' +
                  (i === 0 ? 'bg-card' : 'border-transparent bg-foreground text-background')
                }
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-medium opacity-70">
                    <Icon className="size-4" aria-hidden="true" />
                    {who}
                  </span>
                  <span
                    aria-hidden="true"
                    className={
                      'flex size-10 items-center justify-center rounded-full border transition-all duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-brand group-hover:text-brand-foreground ' +
                      (i === 0 ? '' : 'border-background/25')
                    }
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <h3 className="mt-10 max-w-[18ch] text-3xl leading-tight font-medium">{title}</h3>
                <ul className="mt-6 flex flex-col gap-2.5">
                  {points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-[15px] opacity-80">
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
                <span className="mt-10 inline-flex items-center gap-1.5 font-medium underline-offset-4 group-hover:underline">
                  {cta}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Verification, the core promise */}
        <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <Reveal className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Barangay-Verified</p>
              <h2 className="mt-3 text-4xl leading-[1.05] font-medium tracking-[-0.03em] sm:text-5xl">Checked before they are listed.</h2>
            </div>
            <p className="max-w-[56ch] text-lg text-muted-foreground lg:justify-self-end">
              The Livelihood Desk reviews every worker’s government ID and barangay clearance. Only approved workers appear in the
              directory, so you know who is coming to your door.
            </p>
          </Reveal>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {CHECKS.map((t, i) => (
              <li key={t} className="group flex flex-col justify-between gap-10 bg-card p-6 transition-colors duration-300 hover:bg-muted/60">
                <span className="w-fit rounded-full px-2 py-0.5 text-sm text-muted-foreground tabular-nums transition-colors duration-300 group-hover:bg-brand group-hover:text-brand-foreground">0{i + 1}</span>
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

        {/* Trades: each one opens the directory filtered to it */}
        <section className="border-y bg-card">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Trades</p>
                <h2 className="mt-3 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Help for every kind of raket.</h2>
              </div>
              <Link href={DIRECTORY} className={buttonClass('outline', 'group')}>
                Browse all workers
                <ArrowUpRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
            <ul className="mt-12 grid border-t sm:grid-cols-2 lg:grid-cols-5">
              {TRADE_CATEGORIES.map((t) => (
                <li key={t} className="border-b lg:border-b-0">
                  <Link
                    href={tradeHref(t)}
                    className="group flex h-full items-center gap-4 py-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 sm:pr-6 lg:flex-col lg:items-start lg:py-8"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full border transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:border-transparent group-hover:bg-brand group-hover:text-brand-foreground group-focus-visible:bg-brand group-focus-visible:text-brand-foreground">
                      <TradeIcon trade={t} className="size-5" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[15px] font-medium">{TRADE_LABEL[t]}</span>
                      <span className="grid transition-[grid-template-rows,opacity] duration-300 lg:grid-rows-[0fr] lg:opacity-0 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100 lg:group-focus-visible:grid-rows-[1fr] lg:group-focus-visible:opacity-100">
                        <span className="overflow-hidden text-[13px] text-muted-foreground">
                          <span className="block pt-1">{TRADE_EXAMPLES[t]}</span>
                        </span>
                      </span>
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 text-[13px] text-muted-foreground transition-colors group-hover:text-foreground lg:ml-0">
                      See workers
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-24 sm:px-8 sm:py-32">
          <Reveal>
            <p className="text-sm font-medium text-muted-foreground">How it works</p>
            <h2 className="mt-3 max-w-[18ch] text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Three steps to a job well done.</h2>
          </Reveal>
          <div className="mt-14">
            <HowItWorksDemo />
          </div>
        </section>

        {/* FAQ: native details/summary, so it works without JavaScript and with the keyboard */}
        <section id="faq" className="border-t">
          <div className="mx-auto grid max-w-7xl scroll-mt-8 gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-sm font-medium text-muted-foreground">FAQ</p>
              <h2 className="mt-3 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Good questions.</h2>
              <p className="mt-4 max-w-[36ch] text-muted-foreground">Still unsure? Ask the Livelihood Desk at your barangay hall.</p>
            </div>
            <div className="border-t">
              {FAQ.map(({ q, a }) => (
                <details key={q} className="group border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium transition-[padding] duration-300 outline-none hover:pl-2 focus-visible:ring-[3px] focus-visible:ring-ring/40 [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 group-open:rotate-45 group-open:border-transparent group-open:bg-brand group-open:text-brand-foreground">
                      <Plus className="size-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="max-w-[62ch] pb-6 text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action: inverted panel (black in light mode, white in dark mode) */}
        <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
          <div className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-[2rem] bg-foreground px-8 py-14 text-background sm:px-14 md:flex-row md:items-center">
            <div aria-hidden="true" className="absolute -top-24 -right-16 size-72 rounded-full bg-brand/40 blur-3xl" />
            <div className="relative">
              <h2 className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">Your next raket starts here.</h2>
              <p className="mt-3 max-w-[52ch] opacity-70">Free for residents and workers. Sign up in about a minute.</p>
            </div>
            <div className="relative flex flex-wrap gap-3">
              <Link href="/register" className={buttonClass('primary', 'bg-brand px-7 font-semibold text-brand-foreground hover:bg-brand hover:brightness-110', 'lg')}>
                Find a worker
              </Link>
              <Link
                href="/register?role=SKILLED_WORKER"
                className={buttonClass('ghost', 'border border-background/25 px-7 text-background hover:bg-background/10 hover:text-background', 'lg')}
              >
                Join as a worker
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-col gap-2">
            <Brand className="text-foreground" size={24} />
            <p>Community-verified skilled workers directory for barangay livelihood.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#how-it-works" className="hover:text-foreground">
              How it works
            </a>
            <a href="#faq" className="hover:text-foreground">
              FAQ
            </a>
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Create an account
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
