import DashboardShell from '@/components/layout/DashboardShell'
import { VerificationBanner } from '@/components/worker/VerificationBanner'
import { ActionForm, Card, CardHeader, CouldNotLoad, Input, StatusBadge } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { uploadDocuments } from '@/lib/data/worker-actions'
import { getMyWorker } from '@/lib/data/worker'
import { DOCUMENT_LABEL, DOCUMENT_TYPES } from '@/lib/domain/enums'
import { formatDateTime } from '@/lib/utils'

// S2/A3 Upload ID and Barangay Clearance, with the data privacy notice and consent; View Verification Status.
export default async function VerificationPage() {
  const profile = await requireRole('SKILLED_WORKER')
  const worker = await getMyWorker(profile.id)
  if (!worker) return <CouldNotLoad what="your verification status" />
  const uploaded = new Map(worker.documents.map((d) => [d.type, d.uploadedAt]))
  const locked = worker.verificationStatus === 'PENDING' && !!worker.submittedAt

  return (
    <DashboardShell profile={profile} title="Verification" subtitle="Upload your government ID and barangay clearance to be listed as Barangay-Verified.">
      <VerificationBanner worker={worker} />

      <Card>
        <CardHeader title="Your documents" action={<StatusBadge status={worker.verificationStatus} />} />
        <ul className="flex flex-col gap-2 text-sm">
          {DOCUMENT_TYPES.map((t) => (
            <li key={t} className="flex justify-between gap-2">
              <span>{DOCUMENT_LABEL[t]}</span>
              <span className="text-muted">{uploaded.has(t) ? `Uploaded ${formatDateTime(uploaded.get(t)!)}` : 'Not uploaded'}</span>
            </li>
          ))}
        </ul>
      </Card>

      {!worker.tradeCategory ? (
        <p className="text-sm text-muted">Set your trade category in Profile and Portfolio first.</p>
      ) : locked ? null : (
        <Card>
          <CardHeader title="Upload documents" />
          <div className="mb-4 rounded-xl bg-neutral-soft p-4 text-sm">
            <p className="font-semibold">Data privacy notice</p>
            <p className="mt-1 text-muted">
              We collect a photo or scan of your government ID and barangay clearance only to confirm your identity and
              good standing before listing you. The files are stored privately. Only Barangay Administrators of the
              Livelihood Desk can view them, through links that expire after 10 minutes. Residents never see them.
              (Republic Act No. 10173, Data Privacy Act of 2012.)
            </p>
          </div>
          <ActionForm
            action={uploadDocuments}
            submitLabel="Upload and submit"
            pendingLabel="Uploading…"
            ownerId={profile.id}
            uploads={[
              { field: 'governmentId', label: 'government ID', kind: 'document', documentType: 'GOVERNMENT_ID' },
              { field: 'barangayClearance', label: 'barangay clearance', kind: 'document', documentType: 'BARANGAY_CLEARANCE' },
            ]}
          >
            <Input label="Government ID" name="governmentId" type="file" accept="image/jpeg,image/png,application/pdf" hint="JPG, PNG or PDF, up to 5 MB." />
            <Input label="Barangay clearance" name="barangayClearance" type="file" accept="image/jpeg,image/png,application/pdf" hint="JPG, PNG or PDF, up to 5 MB." />
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="consent" required className="mt-1" />
              <span>I have read the data privacy notice and agree to share these documents with the Livelihood Desk.</span>
            </label>
          </ActionForm>
        </Card>
      )}
    </DashboardShell>
  )
}
