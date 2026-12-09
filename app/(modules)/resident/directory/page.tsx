import Link from 'next/link'
import DashboardShell from '@/components/layout/DashboardShell'
import { Badge, buttonClass, Card, CouldNotLoad, EmptyState, Input, Select, Stars } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { searchWorkers } from '@/lib/data/directory'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

// S4 Search Worker Directory: Resident.searchWorkers(trade, subService, purok).
export default async function DirectoryPage({ searchParams }: PageProps<'/resident/directory'>) {
  const profile = await requireRole('RESIDENT')
  const sp = await searchParams
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
  const query = { trade: one(sp.trade), subService: one(sp.subService), purok: one(sp.purok) }
  const workers = await searchWorkers(query)

  return (
    <DashboardShell profile={profile} title="Find a Worker" subtitle="Only Barangay-Verified workers are listed, best rated first.">
      <Card>
        <form className="grid gap-4 sm:grid-cols-4 sm:items-end" role="search">
          <Select
            label="Trade"
            name="trade"
            defaultValue={query.trade}
            options={[{ value: '', label: 'All trades' }, ...TRADE_CATEGORIES.map((t) => ({ value: t, label: TRADE_LABEL[t] }))]}
          />
          <Input label="Service" name="subService" defaultValue={query.subService} placeholder="e.g. Aircon cleaning" />
          <Input label="Purok / zone" name="purok" defaultValue={query.purok} />
          <button className={buttonClass('primary')}>Search</button>
        </form>
      </Card>

      {!workers ? (
        <CouldNotLoad what="the directory" />
      ) : workers.length === 0 ? (
        <EmptyState title="No workers match">Try another trade or clear the filters.</EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {workers.map((w) => (
            <li key={w.workerId}>
              <Card className="flex h-full flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold">{w.fullName}</p>
                  <Badge tone="success">Barangay-Verified</Badge>
                </div>
                <p className="text-[13px] text-muted">
                  {w.tradeCategory ? TRADE_LABEL[w.tradeCategory] : 'Trade not set'} · {w.purokZone}
                </p>
                <Stars value={w.reliabilityScore} />
                <p className="text-[13px] text-muted">{w.completedJobs} completed jobs</p>
                {w.subServices.length > 0 && <p className="text-sm">{w.subServices.join(', ')}</p>}
                <Link href={`/resident/directory/${w.workerId}`} className={buttonClass('outline', 'mt-auto self-start')}>
                  View profile
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </DashboardShell>
  )
}
