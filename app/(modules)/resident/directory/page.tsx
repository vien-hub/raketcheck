import Link from 'next/link'
import { ArrowRight, CheckCircle2, MapPin, Search, SearchX } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { TradeIcon } from '@/components/brand/TradeIcon'
import { Avatar, buttonClass, Card, CouldNotLoad, EmptyState, Input, Select, Stars, VerifiedBadge } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { cn } from '@/lib/utils'
import { searchWorkers } from '@/lib/data/directory'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

// S4 Search Worker Directory: Resident.searchWorkers(trade, subService, purok).
export default async function DirectoryPage({ searchParams }: PageProps<'/resident/directory'>) {
  const profile = await requireRole('RESIDENT')
  const sp = await searchParams
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
  const query = { trade: one(sp.trade), subService: one(sp.subService), purok: one(sp.purok) }
  const workers = await searchWorkers(query)
  const filtered = !!(query.trade || query.subService || query.purok)
  // Quick trade chips keep the other filters and swap only the trade.
  const tradeHref = (trade: string) => {
    const params = new URLSearchParams()
    if (trade) params.set('trade', trade)
    if (query.subService) params.set('subService', query.subService)
    if (query.purok) params.set('purok', query.purok)
    const qs = params.toString()
    return '/resident/directory' + (qs ? '?' + qs : '')
  }
  const chip = (on: boolean) =>
    cn(
      'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
      on
        ? 'border-primary bg-primary text-primary-foreground shadow-soft'
        : 'bg-card text-muted-foreground hover:-translate-y-0.5 hover:border-primary/30 hover:text-foreground'
    )

  return (
    <DashboardShell profile={profile} title="Find a Worker" subtitle="Only Barangay-Verified workers are listed, best rated first.">
      <Card className="p-4 sm:p-5">
        <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end" role="search">
          <Select
            label="Trade"
            name="trade"
            defaultValue={query.trade}
            options={[{ value: '', label: 'All trades' }, ...TRADE_CATEGORIES.map((t) => ({ value: t, label: TRADE_LABEL[t] }))]}
          />
          <Input label="Service" name="subService" defaultValue={query.subService} placeholder="e.g. Aircon cleaning" />
          <Input label="Purok / zone" name="purok" defaultValue={query.purok} placeholder="e.g. Purok 3" />
          <div className="flex gap-2">
            <button className={buttonClass('primary', 'flex-1 lg:flex-none')}>
              <Search aria-hidden="true" />
              Search
            </button>
            {filtered && (
              <Link href="/resident/directory" className={buttonClass('ghost')}>
                Clear
              </Link>
            )}
          </div>
        </form>
      </Card>

      <nav aria-label="Filter by trade" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <ul className="flex gap-2 py-1 sm:flex-wrap">
          <li>
            <Link href={tradeHref('')} aria-current={!query.trade ? 'page' : undefined} className={chip(!query.trade)}>
              All trades
            </Link>
          </li>
          {TRADE_CATEGORIES.map((t) => (
            <li key={t}>
              <Link href={tradeHref(t)} aria-current={query.trade === t ? 'page' : undefined} className={chip(query.trade === t)}>
                <TradeIcon trade={t} className="size-3.5" />
                {TRADE_LABEL[t]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {!workers ? (
        <CouldNotLoad what="the directory" />
      ) : workers.length === 0 ? (
        <EmptyState title="No workers match" icon={SearchX}>
          Try another trade or clear the filters.
        </EmptyState>
      ) : (
        <>
          <p className="-mb-2 text-sm text-muted-foreground">
            {workers.length} {workers.length === 1 ? 'worker' : 'workers'} found
          </p>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {workers.map((w) => (
              <li key={w.workerId}>
                <Card className="group relative flex h-full flex-col gap-4 transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift">
                  <div className="flex items-start gap-3">
                    <Avatar name={w.fullName} className="size-12 text-sm ring-4 ring-secondary" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        <Link href={`/resident/directory/${w.workerId}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40">
                          {w.fullName}
                        </Link>
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[13px] text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{w.purokZone}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-highlight px-2.5 text-xs font-medium text-highlight-foreground">
                      <TradeIcon trade={w.tradeCategory} className="size-3.5" />
                      {w.tradeCategory ? TRADE_LABEL[w.tradeCategory] : 'Trade not set'}
                    </span>
                    <VerifiedBadge />
                  </div>
                  {w.subServices.length > 0 && <p className="line-clamp-2 text-sm text-muted-foreground">{w.subServices.join(' · ')}</p>}
                  <div className="mt-auto flex items-center justify-between gap-2 border-t pt-4">
                    <div className="flex flex-col gap-0.5">
                      <Stars value={w.reliabilityScore} />
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        {w.completedJobs} completed jobs
                      </span>
                    </div>
                    <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-primary-foreground">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </DashboardShell>
  )
}
