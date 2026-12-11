/* eslint-disable @next/next/no-img-element */
import { Images, UserRound } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { ActionForm, Card, CardHeader, CouldNotLoad, Input, Select, Textarea } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { addPortfolioPhoto, removePortfolioPhoto, updateWorkerProfile } from '@/lib/data/worker-actions'
import { getMyWorker } from '@/lib/data/worker'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'
import { MAX_PORTFOLIO_PHOTOS } from '@/lib/domain/uploads'

// A8 Manage Profile and Portfolio (SkilledWorker.updateProfile(), addPortfolioPhoto()).
export default async function WorkerProfilePage() {
  const profile = await requireRole('SKILLED_WORKER')
  const worker = await getMyWorker(profile.id)
  if (!worker) return <CouldNotLoad what="your profile" />

  return (
    <DashboardShell profile={profile} title="Profile and Portfolio" subtitle="Keep your trade, services and rates up to date.">
      <Card>
        <CardHeader title="Profile" description="What residents see in the directory." icon={UserRound} />
        <ActionForm action={updateWorkerProfile} submitLabel="Save profile">
          <Select
            label="Trade category"
            name="tradeCategory"
            defaultValue={worker.tradeCategory ?? ''}
            options={[{ value: '', label: 'Choose one' }, ...TRADE_CATEGORIES.map((t) => ({ value: t, label: TRADE_LABEL[t] }))]}
          />
          <Input
            label="Services you offer"
            name="subServices"
            defaultValue={worker.subServices.join(', ')}
            hint="Separate with commas, for example: Pipe repair, Faucet installation"
          />
          <Textarea label="Rates" name="serviceRates" defaultValue={worker.serviceRates} maxLength={500} hint="For example: ₱500 per visit, materials not included" />
          <Input label="Purok / zone" name="purokZone" defaultValue={profile.purokZone} />
          <Textarea label="About you" name="bio" defaultValue={worker.bio} maxLength={1000} />
        </ActionForm>
      </Card>

      <Card>
        <CardHeader title={`Portfolio (${worker.photos.length}/${MAX_PORTFOLIO_PHOTOS})`} description="Photos of past work help residents choose you." icon={Images} />
        {worker.photos.length > 0 && (
          <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {worker.photos.map((p) => (
              <li key={p.photoId} className="flex flex-col gap-2">
                <img src={p.url} alt="Portfolio" className="aspect-square w-full rounded-lg object-cover ring-1 ring-border" />
                <ActionForm inline action={removePortfolioPhoto} hidden={{ photoId: p.photoId }} submitLabel="Remove" submitVariant="ghost" pendingLabel="Removing…" />
              </li>
            ))}
          </ul>
        )}
        {worker.photos.length < MAX_PORTFOLIO_PHOTOS && (
          <ActionForm
            action={addPortfolioPhoto}
            submitLabel="Add photo"
            pendingLabel="Uploading…"
            ownerId={profile.id}
            uploads={[{ field: 'photo', label: 'photo', kind: 'photo' }]}
          >
            <Input label="Photo of your past work" name="photo" type="file" accept="image/jpeg,image/png" hint="JPG or PNG, up to 5 MB." />
          </ActionForm>
        )}
      </Card>
    </DashboardShell>
  )
}
