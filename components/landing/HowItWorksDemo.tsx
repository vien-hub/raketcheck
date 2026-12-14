'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, BadgeCheck, CalendarClock, Check, MapPin, RotateCcw, Search, Send, Star } from 'lucide-react'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/Badge'
import { TRADE_CATEGORIES, type TradeCategory } from '@/lib/domain/enums'
import { cn } from '@/lib/utils'

// Sample people for the demo only; nothing here comes from or goes to the database.
const SAMPLE: { name: string; purok: string; trade: TradeCategory; rating: number; job: string }[] = [
  { name: 'Mario Santos', purok: 'Purok 3', trade: 'PLUMBING_WATERWORKS', rating: 4.8, job: 'Kitchen sink is leaking under the cabinet.' },
  { name: 'Liza Ramos', purok: 'Purok 1', trade: 'PLUMBING_WATERWORKS', rating: 4.5, job: 'Kitchen sink is leaking under the cabinet.' },
  { name: 'Ben Dizon', purok: 'Purok 4', trade: 'ELECTRICAL_APPLIANCE_REPAIR', rating: 4.7, job: 'Aircon is not cooling, needs cleaning.' },
  { name: 'Rey Cruz', purok: 'Purok 2', trade: 'CARPENTRY_MASONRY', rating: 4.6, job: 'Cabinet door hinge is broken.' },
  { name: 'Nena Flores', purok: 'Purok 5', trade: 'HOUSEHOLD_UTILITY_HELP', rating: 4.9, job: 'General cleaning before a family party.' },
  { name: 'Jojo Lim', purok: 'Purok 3', trade: 'MOTORCYCLE_BIKE_REPAIR', rating: 4.4, job: 'Flat rear tire, home service please.' },
]

const SHORT: Record<TradeCategory, string> = {
  PLUMBING_WATERWORKS: 'Plumbing',
  ELECTRICAL_APPLIANCE_REPAIR: 'Electrical',
  CARPENTRY_MASONRY: 'Carpentry',
  HOUSEHOLD_UTILITY_HELP: 'Household',
  MOTORCYCLE_BIKE_REPAIR: 'Motorcycle',
}

const STEPS = [
  { title: 'Search', text: 'Pick a trade and see verified workers nearby, best rated first.' },
  { title: 'Request', text: 'Describe the job and choose a time. The worker accepts or declines.' },
  { title: 'Confirm and rate', text: 'Confirm the job is done, then rate it to help the next neighbor.' },
]

const SLOTS = ['Sat, 9:00 AM', 'Sun, 2:00 PM', 'Mon, 8:00 AM']
const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

/** "How it works" you can click through: search, request, confirm and rate, on sample data. */
export function HowItWorksDemo() {
  const id = useId()
  const [step, setStep] = useState(0)
  const [trade, setTrade] = useState<TradeCategory>('PLUMBING_WATERWORKS')
  const [worker, setWorker] = useState(SAMPLE[0])
  const [slot, setSlot] = useState(SLOTS[0])
  const [request, setRequest] = useState<'draft' | 'pending' | 'accepted'>('draft')
  const [confirmed, setConfirmed] = useState(false)
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  // The worker "accepts" a moment after the request is sent.
  useEffect(() => {
    if (request !== 'pending') return
    const t = setTimeout(() => setRequest('accepted'), 1400)
    return () => clearTimeout(t)
  }, [request])

  const go = (n: number) => {
    setStep(n)
    tabs.current[n]?.focus()
  }
  const pick = (w: (typeof SAMPLE)[number]) => {
    setWorker(w)
    setRequest('draft')
    setConfirmed(false)
    setRating(0)
    setStep(1)
  }
  const reset = () => {
    setTrade('PLUMBING_WATERWORKS')
    setWorker(SAMPLE[0])
    setSlot(SLOTS[0])
    setRequest('draft')
    setConfirmed(false)
    setRating(0)
    setStep(0)
  }

  const results = SAMPLE.filter((w) => w.trade === trade).sort((a, b) => b.rating - a.rating)

  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
      {/* Steps */}
      <div
        role="tablist"
        aria-label="How it works"
        aria-orientation="vertical"
        className="flex flex-col gap-2"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault()
            go((step + 1) % STEPS.length)
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault()
            go((step + STEPS.length - 1) % STEPS.length)
          }
        }}
      >
        {STEPS.map((s, i) => {
          const on = i === step
          return (
            <button
              key={s.title}
              ref={(el) => {
                tabs.current[i] = el
              }}
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={on}
              aria-controls={`${id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => setStep(i)}
              className={cn(
                'group relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
                on ? 'border-foreground bg-card shadow-lift' : 'border-transparent hover:bg-card/70'
              )}
            >
              <div className="flex items-center gap-4">
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors duration-300',
                    on ? 'bg-brand text-brand-foreground' : 'border text-muted-foreground group-hover:text-foreground'
                  )}
                >
                  {i + 1}
                </span>
                <span className={cn('text-xl font-medium transition-colors', on ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground')}>
                  {s.title}
                </span>
              </div>
              <div className={cn('grid transition-[grid-template-rows] duration-300', on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                <p className="overflow-hidden pl-13 text-muted-foreground">
                  <span className="block pt-2">{s.text}</span>
                </p>
              </div>
            </button>
          )
        })}
        <p className="mt-2 pl-5 text-sm text-muted-foreground">Try it: click through the example on the right.</p>
      </div>

      {/* Live example */}
      <div className="relative">
        <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--brand)_35%,transparent),transparent)] opacity-60 blur-2xl" />
        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${step}`}
          className="overflow-hidden rounded-[2rem] border bg-card shadow-float"
        >
          <div className="flex items-center justify-between border-b px-5 py-3.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">Example · sample data</span>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Restart
            </button>
          </div>

          <div key={step} className="min-h-[25rem] animate-fade-up p-5 sm:p-6">
            {step === 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex h-11 items-center gap-2 rounded-full border bg-background px-4 text-sm text-muted-foreground">
                  <Search className="size-4" aria-hidden="true" />
                  Workers near you
                </div>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Trade">
                  {TRADE_CATEGORIES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={t === trade}
                      onClick={() => setTrade(t)}
                      className={cn(
                        'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                        t === trade ? 'border-foreground bg-foreground text-background' : 'text-muted-foreground hover:border-foreground/40 hover:text-foreground'
                      )}
                    >
                      <TradeIcon trade={t} className="size-3.5" />
                      {SHORT[t]}
                    </button>
                  ))}
                </div>
                <ul className="flex flex-col gap-2">
                  {results.map((w) => (
                    <li key={w.name}>
                      <button
                        type="button"
                        onClick={() => pick(w)}
                        className="group flex w-full items-center gap-3 rounded-2xl border bg-background p-3 text-left transition-all outline-none hover:border-foreground/40 hover:shadow-soft focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        <Avatar name={w.name} className="size-10" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 font-medium">
                            {w.name}
                            <BadgeCheck className="size-4 text-success" aria-label="Barangay-Verified" />
                          </span>
                          <span className="flex items-center gap-1 text-[13px] text-muted-foreground">
                            <MapPin className="size-3" aria-hidden="true" />
                            {w.purok}
                            <span aria-hidden="true">·</span>
                            <Star className="size-3 fill-current" aria-hidden="true" />
                            {w.rating.toFixed(1)}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-brand-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100">
                          Book
                          <ArrowRight className="size-3" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="text-[13px] text-muted-foreground">Tap a worker to send a request.</p>
              </div>
            )}

            {step === 1 && (
              <div className="flex flex-col gap-4">
                <WorkerHeader worker={worker} status={request === 'draft' ? null : request === 'pending' ? 'PENDING' : 'ACCEPTED'} />
                <div>
                  <p className="mb-1.5 text-[13px] font-medium">What needs to be done?</p>
                  <p className="rounded-2xl bg-muted px-4 py-3 text-sm">{worker.job}</p>
                </div>
                <div>
                  <p className="mb-1.5 text-[13px] font-medium">When?</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Preferred time">
                    {SLOTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={s === slot}
                        disabled={request !== 'draft'}
                        onClick={() => setSlot(s)}
                        className={cn(
                          'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60',
                          s === slot ? 'border-foreground bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <CalendarClock className="size-3.5" aria-hidden="true" />
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div aria-live="polite" className="mt-auto">
                  {request === 'draft' && (
                    <button
                      type="button"
                      onClick={() => setRequest('pending')}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-foreground text-sm font-medium text-background transition-transform outline-none hover:scale-[1.01] focus-visible:ring-[3px] focus-visible:ring-ring/40 active:scale-[0.99]"
                    >
                      <Send className="size-4" aria-hidden="true" />
                      Send booking request
                    </button>
                  )}
                  {request === 'pending' && (
                    <p className="flex h-11 items-center justify-center gap-2 rounded-full border text-sm text-muted-foreground">
                      <span className="size-2 animate-pulse rounded-full bg-warning" aria-hidden="true" />
                      Waiting for {worker.name.split(' ')[0]} to accept…
                    </p>
                  )}
                  {request === 'accepted' && (
                    <div className="flex flex-col gap-2">
                      <p className="flex items-center gap-2 rounded-2xl bg-success-soft px-4 py-3 text-sm text-success">
                        <Check className="size-4" aria-hidden="true" />
                        Accepted for {slot}.
                      </p>
                      <button
                        type="button"
                        onClick={() => go(2)}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand text-sm font-semibold text-brand-foreground transition-transform outline-none hover:scale-[1.01] focus-visible:ring-[3px] focus-visible:ring-ring/40"
                      >
                        Job done? Confirm and rate
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-5">
                <WorkerHeader worker={worker} status={confirmed ? 'COMPLETED' : 'ACCEPTED'} />
                {!confirmed ? (
                  <div className="flex flex-col gap-3 rounded-2xl border border-dashed p-5 text-center">
                    <p className="font-medium">{worker.name.split(' ')[0]} marked the job as done.</p>
                    <p className="text-sm text-muted-foreground">Check the work, then confirm it below.</p>
                    <button
                      type="button"
                      onClick={() => setConfirmed(true)}
                      className="mx-auto mt-1 inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background outline-none hover:scale-[1.02] focus-visible:ring-[3px] focus-visible:ring-ring/40"
                    >
                      <Check className="size-4" aria-hidden="true" />
                      Confirm job completed
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 rounded-2xl bg-muted/60 p-6 text-center">
                    <p className="font-medium">How did {worker.name.split(' ')[0]} do?</p>
                    <div role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
                      {[1, 2, 3, 4, 5].map((n) => {
                        const lit = n <= (hover || rating)
                        return (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={rating === n}
                            aria-label={`${n} star${n > 1 ? 's' : ''}`}
                            onMouseEnter={() => setHover(n)}
                            onFocus={() => setHover(n)}
                            onBlur={() => setHover(0)}
                            onClick={() => setRating(n)}
                            className="rounded-full p-1 outline-none transition-transform hover:scale-125 focus-visible:ring-2 focus-visible:ring-ring/40"
                          >
                            <Star className={cn('size-8 transition-colors', lit ? 'fill-foreground text-foreground' : 'text-input')} aria-hidden="true" />
                          </button>
                        )
                      })}
                    </div>
                    <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
                      {RATING_WORDS[hover || rating] || 'Tap a star'}
                    </p>
                    {rating > 0 && (
                      <p className="animate-fade-up rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground">
                        Thanks! Your rating helps the next neighbor.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkerHeader({ worker, status }: { worker: (typeof SAMPLE)[number]; status: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={worker.name} className="size-11" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{worker.name}</p>
        <p className="flex items-center gap-1 text-[13px] text-muted-foreground">
          <TradeIcon trade={worker.trade} className="size-3.5" />
          {SHORT[worker.trade]} · {worker.purok}
        </p>
      </div>
      {status && <StatusBadge status={status} />}
    </div>
  )
}
