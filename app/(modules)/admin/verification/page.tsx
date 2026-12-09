import DashboardShell from '@/components/layout/DashboardShell'
import { ActionForm, Card, CouldNotLoad, EmptyState, Textarea } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { reviewRegistration } from '@/lib/data/admin-actions'
import { getVerificationQueue } from '@/lib/data/admin'
import { DOCUMENT_LABEL, TRADE_LABEL } from '@/lib/domain/enums'
import { formatDateTime } from '@/lib/utils'

// S3/A3 Review Worker Verification Queue; Approve or Reject Registration. Documents open through signed links.
export default async function VerificationQueuePage() {
  const profile = await requireRole('ADMINISTRATOR')
  const queue = await getVerificationQueue()

  return (
    <DashboardShell profile={profile} title="Verification Queue" subtitle="Oldest first. Document links expire after 10 minutes; reload to get new ones.">
      {!queue ? (
        <CouldNotLoad what="the verification queue" />
      ) : queue.length === 0 ? (
        <EmptyState title="Queue is empty">New worker registrations appear here once both documents are uploaded.</EmptyState>
      ) : (
        queue.map((w) => (
          <Card key={w.workerId} className="flex flex-col gap-4">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-semibold">{w.fullName}</p>
                <p className="text-[13px] text-muted">
                  {w.tradeCategory ? TRADE_LABEL[w.tradeCategory] : 'No trade'} · {w.purokZone} · {w.contactNumber} · {w.email}
                </p>
                {w.subServices.length > 0 && <p className="mt-1 text-sm">{w.subServices.join(', ')}</p>}
              </div>
              <p className="text-[13px] text-muted">Submitted {formatDateTime(w.submittedAt)}</p>
            </div>
            <ul className="flex flex-wrap gap-3 text-sm">
              {w.documents.map((d) => (
                <li key={d.type}>
                  {d.url ? (
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                      View {DOCUMENT_LABEL[d.type]}
                    </a>
                  ) : (
                    <span className="text-danger">{DOCUMENT_LABEL[d.type]}: link unavailable</span>
                  )}
                </li>
              ))}
            </ul>
            <div className="grid gap-4 md:grid-cols-2">
              <ActionForm action={reviewRegistration} hidden={{ workerId: w.workerId, decision: 'approve' }} submitLabel="Approve registration" />
              <ActionForm
                action={reviewRegistration}
                hidden={{ workerId: w.workerId, decision: 'reject' }}
                submitLabel="Reject"
                submitVariant="danger"
              >
                <Textarea label="Remarks for the worker" name="remarks" required maxLength={500} />
              </ActionForm>
            </div>
          </Card>
        ))
      )}
    </DashboardShell>
  )
}
