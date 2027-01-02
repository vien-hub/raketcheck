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
  Plus,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react'
import { Brand } from '@/components/brand/Logo'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { HowItWorksDemo } from '@/components/landing/HowItWorksDemo'
import { Reveal } from '@/components/landing/Reveal'
import { Avatar, buttonClass, Stars, StatusBadge, ThemeToggle, VerifiedBadge } from '@/components/ui'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

/*
  ─── HERO PHOTO ──────────────────────────────────────────────────────────────────────────────────────
  Put a photo at public/hero.jpg (for example local workers on the job, 1600px wide or more) and the hero shows
  it on the right. Without it, the hero shows an example worker card.
  ──────────────────────────────────────────────────────────────────────────────────────────────────────
*/
const HERO_SRC = '/hero.jpg'
const hasHeroPhoto = existsSync(path.join(process.cwd(), 'public', HERO_SRC))

// Trade tiles open the directory. Signed-out visitors are asked to sign in first and then land on
// these same results (the proxy remembers the page in ?next=).
const DIRECTORY = '/resident/directory'
const tradeHref = (trade: string) => `${DIRECTORY}?trade=${trade}`

// Example services shown when a trade tile is hovered or focused.
const TRADE_EXAMPLES: Record<(typeof TRADE_CATEGORIES)[number], string> = {
  PLUMBING_WATERWORKS: 'Leak repair, faucets, pipes, declogging',
  ELECTRICAL_APPLIANCE_REPAIR: 'Wiring, aircon cleaning, fans, outlets',
  CARPENTRY_MASONRY: 'Cabinets, roofing, tiling, small builds',
  HOUSEHOLD_UTILITY_HELP: 'Cleaning, laundry, errands, event help',
  MOTORCYCLE_BIKE_REPAIR: 'Change oil, brakes, flat tires',
}

const TRUST = [
  { icon: IdCard, title: 'Government ID checked', text: 'The Livelihood Desk reviews it before listing.' },
  { icon: ShieldCheck, title: 'Barangay clearance on file', text: 'No clearance, no listing.' },
  { icon: Star, title: 'Ratings from real jobs only', text: 'Only a completed booking can be rated.' },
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
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Brand className="sm:text-2xl" tagline="sm" />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
            <a href="#how-it-works" className={buttonClass('ghost', 'hidden md:inline-flex')}>
              How it works
            </a>
            <a href="#faq" className={buttonClass('ghost', 'hidden md:inline-flex')}>
              FAQ
            </a>
            <ThemeToggle />
            <Link href="/login" className={buttonClass('outline', 'hidden sm:inline-flex')}>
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
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium">
              <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
              May sira sa bahay? May RaketCheck.
            </p>
            <h1 className="mt-6 text-4xl leading-[1.2] font-extrabold tracking-tight md:text-6xl md:leading-[1.2]">
              Skilled hands.
              <br />
              <span className="rounded-lg bg-brand box-decoration-clone px-2.5 text-brand-foreground md:px-3.5">Verified by your barangay.</span>
            </h1>
            <p className="mt-6 max-w-[60ch] text-base leading-relaxed text-muted-foreground md:text-lg">
              Find a plumber, electrician, carpenter and more in your purok. Every worker is checked by the Livelihood Desk and
              rated by neighbors after real jobs.
            </p>

            {/* Finding a worker needs an account, so the hero leads to sign-up and sign-in. */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={buttonClass('primary', 'font-bold max-sm:w-full', 'lg')}>
                Create a free account
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="/login" className={buttonClass('ink', 'max-sm:w-full', 'lg')}>
                Sign in
              </Link>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              Offering a service?{' '}
              <Link href="/register?role=SKILLED_WORKER" className="rounded-sm font-semibold text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Join as a worker, it’s free
              </Link>
            </p>
          </div>

          {hasHeroPhoto ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border lg:aspect-[4/5]">
              <Image src={HERO_SRC} alt="" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          ) : (
            <ExampleWorker />
          )}
        </section>

        {/* Trust strip */}
        <section aria-label="Why you can trust the listings" className="mx-auto max-w-7xl px-4 sm:px-8">
          <ul className="grid divide-y rounded-xl border bg-card shadow-soft md:grid-cols-3 md:divide-x md:divide-y-0">
            {TRUST.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4 p-6">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Two clear paths: resident or worker */}
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-8 md:pt-24">
          <Reveal>
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Who it’s for</p>
            <h2 className="mt-3 max-w-[20ch] text-3xl leading-[1.15] font-bold tracking-tight md:text-4xl">One app for the whole barangay.</h2>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {PATHS.map(({ icon: Icon, who, title, points, cta, href }, i) => (
              <Link
                key={who}
                href={href}
                className={
                  'group flex flex-col rounded-xl border p-6 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-8 ' +
                  (i === 0 ? 'bg-card hover:border-foreground' : 'border-ink bg-ink text-ink-foreground')
                }
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold">
                    <Icon className="size-4" aria-hidden="true" />
                    {who}
                  </span>
                  <span
                    aria-hidden="true"
                    className={
                      'flex size-10 items-center justify-center rounded-lg border transition-colors group-hover:border-transparent group-hover:bg-brand group-hover:text-brand-foreground ' +
                      (i === 0 ? '' : 'border-ink-foreground/30')
                    }
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <h3 className="mt-8 max-w-[20ch] text-2xl leading-tight font-bold tracking-tight">{title}</h3>
                <ul className="mt-6 flex flex-col gap-2.5">
                  {points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-[15px]">
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
                <span className="mt-8 inline-flex items-center gap-1.5 font-semibold underline-offset-4 group-hover:underline">
                  {cta}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Verification, the core promise */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 md:py-24">
          <Reveal className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Barangay-Verified</p>
              <h2 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight md:text-4xl">Checked before they are listed.</h2>
            </div>
            <p className="max-w-[56ch] text-lg text-muted-foreground lg:justify-self-end">
              The Livelihood Desk reviews every worker’s government ID and barangay clearance. Only approved workers appear in the
              directory, so you know who is coming to your door.
            </p>
          </Reveal>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {CHECKS.map((t, i) => (
              <li key={t} className="group flex flex-col justify-between gap-10 bg-card p-6 transition-colors hover:bg-muted">
                <span className="w-fit rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-brand-foreground tabular-nums">0{i + 1}</span>
                <span className="flex items-start gap-2.5 text-[15px] font-semibold">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {t}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border bg-card p-6">
              <Star className="size-5" aria-hidden="true" />
              <h3 className="mt-5 text-lg font-semibold">Honest ratings</h3>
              <p className="mt-2 text-muted-foreground">
                Only residents who completed a booking can rate, so a worker’s reliability score is earned job by job.
              </p>
            </div>
            <div className="rounded-xl border bg-card p-6">
              <CalendarCheck className="size-5" aria-hidden="true" />
              <h3 className="mt-5 text-lg font-semibold">Simple booking</h3>
              <p className="mt-2 text-muted-foreground">Describe the job, pick a time, and track it from request to completion in one place.</p>
            </div>
          </div>
        </section>

        {/* Trades: each one opens the directory filtered to it */}
        <section className="border-y bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 md:py-24">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Trades</p>
                <h2 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight md:text-4xl">Help for every kind of raket.</h2>
              </div>
              <Link href={DIRECTORY} className={buttonClass('outline', 'group')}>
                Browse all workers
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Reveal>
            <ul className="mt-12 grid border-t sm:grid-cols-2 lg:grid-cols-5">
              {TRADE_CATEGORIES.map((t) => (
                <li key={t} className="border-b lg:border-b-0">
                  <Link
                    href={tradeHref(t)}
                    className="group flex h-full items-center gap-4 py-6 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-6 lg:flex-col lg:items-start lg:py-8"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border transition-colors group-hover:border-transparent group-hover:bg-brand group-hover:text-brand-foreground group-focus-visible:bg-brand group-focus-visible:text-brand-foreground">
                      <TradeIcon trade={t} className="size-5" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[15px] font-semibold">{TRADE_LABEL[t]}</span>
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
        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-8 md:py-24">
          <Reveal>
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">How it works</p>
            <h2 className="mt-3 max-w-[18ch] text-3xl leading-[1.15] font-bold tracking-tight md:text-4xl">Three steps to a job well done.</h2>
          </Reveal>
          <div className="mt-14">
            <HowItWorksDemo />
          </div>
        </section>

        {/* FAQ: native details/summary, so it works without JavaScript and with the keyboard */}
        <section id="faq" className="border-t">
          <div className="mx-auto grid max-w-7xl scroll-mt-20 gap-12 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">FAQ</p>
              <h2 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight md:text-4xl">Good questions.</h2>
              <p className="mt-4 max-w-[36ch] text-muted-foreground">Still unsure? Ask the Livelihood Desk at your barangay hall.</p>
            </div>
            <div className="border-t">
              {FAQ.map(({ q, a }) => (
                <details key={q} className="group border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-base font-semibold outline-none md:text-lg focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border transition-[transform,color,background-color] duration-200 group-open:rotate-45 group-open:border-transparent group-open:bg-brand group-open:text-brand-foreground">
                      <Plus className="size-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="max-w-[62ch] pb-6 text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-8 md:pb-24">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl bg-brand p-8 text-brand-foreground md:flex-row md:items-center md:p-12">
            <div>
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Your next raket starts here.</h2>
              <p className="mt-2 max-w-[52ch]">Free for residents and workers. Sign up in about a minute.</p>
            </div>
            <div className="flex flex-wrap gap-3 max-sm:w-full">
              <Link href="/register" className={buttonClass('ink', 'bg-brand-foreground text-white hover:bg-brand-foreground/85 max-sm:w-full', 'lg')}>
                Find a worker
              </Link>
              <Link
                href="/register?role=SKILLED_WORKER"
                className={buttonClass('ghost', 'border border-brand-foreground text-brand-foreground hover:bg-brand-hover hover:text-brand-foreground max-sm:w-full', 'lg')}
              >
                Join as a worker
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer data-theme="dark" className="border-t bg-[#080808]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-col gap-2">
            <Brand className="text-2xl" tagline="always" />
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

// What a listing looks like, on made-up data. Labelled as an example so nobody takes it for a real person.
function ExampleWorker() {
  return (
    <figure className="min-w-0 rounded-xl border bg-surface p-4 sm:p-6">
      <div className="rounded-xl border bg-card p-5 shadow-soft">
        <div className="flex items-center gap-3">
          <Avatar name="Mario Santos" className="size-12 text-sm" />
          <div className="min-w-0">
            <p className="font-semibold">Mario Santos</p>
            <p className="text-sm text-muted-foreground">Plumbing · Purok 3</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <VerifiedBadge />
          <Stars value={4.8} />
        </div>
        <ul className="mt-5 flex flex-col gap-3 border-t pt-5 text-sm">
          {['Government ID checked', 'Barangay clearance on file', 'Rated by residents after real jobs'].map((text) => (
            <li key={text} className="flex items-center gap-2.5">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border bg-card p-5 shadow-soft">
        <div className="min-w-0">
          <p className="text-sm font-semibold">Kitchen sink repair</p>
          <p className="mt-0.5 text-sm text-muted-foreground">Saturday, 9:00 AM</p>
        </div>
        <StatusBadge status="ACCEPTED" />
      </div>
      <figcaption className="mt-4 text-center text-xs text-muted-foreground">Example listing with sample data</figcaption>
    </figure>
  )
}
