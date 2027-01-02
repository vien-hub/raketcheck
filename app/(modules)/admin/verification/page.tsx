import { CalendarClock, FileText, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import { ActionForm, Avatar, buttonClass, Card, CouldNotLoad, EmptyState, Textarea } from '@/components/ui'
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
        <EmptyState title="Queue is empty" icon={ShieldCheck}>New worker registrations appear here once both documents are uploaded.</EmptyState>
      ) : (
        queue.map((w) => (
          <Card key={w.workerId} className="flex flex-col gap-4">
            <div className="flex flex-wrap justify-between gap-3">
              <div className="flex min-w-0 gap-3">
                <Avatar name={w.fullName} className="size-11" />
                <div className="min-w-0">
                  <p className="font-semibold">
                    {w.fullName} <span className="font-normal text-muted-foreground">· {w.tradeCategory ? TRADE_LABEL[w.tradeCategory] : 'No trade'}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden="true" />{w.purokZone}</span>
                    <span className="inline-flex items-center gap-1"><Phone className="size-3.5" aria-hidden="true" />{w.contactNumber}</span>
                    <span className="inline-flex items-center gap-1"><Mail className="size-3.5" aria-hidden="true" />{w.email}</span>
                  </p>
                  {w.subServices.length > 0 && <p className="mt-2 text-sm">{w.subServices.join(' · ')}</p>}
                </div>
              </div>
              <p className="inline-flex items-center gap-1 text-[13px] text-muted-foreground">
                <CalendarClock className="size-3.5" aria-hidden="true" />
                Submitted {formatDateTime(w.submittedAt)}
              </p>
            </div>
            <ul className="flex flex-wrap gap-2 text-sm">
              {w.documents.map((d) => (
                <li key={d.type}>
                  {d.url ? (
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className={buttonClass('outline', undefined, 'sm')}>
                      <FileText aria-hidden="true" />
                      View {DOCUMENT_LABEL[d.type]}
                    </a>
                  ) : (
                    <span className="text-danger">{DOCUMENT_LABEL[d.type]}: link unavailable</span>
                  )}
                </li>
              ))}
            </ul>
            <div className="grid gap-4 border-t pt-4 md:grid-cols-2">
              <ActionForm action={reviewRegistration} hidden={{ workerId: w.workerId, decision: 'approve' }} submitLabel="Approve registration" />
              <ActionForm
                action={reviewRegistration}
                hidden={{ workerId: w.workerId, decision: 'reject' }}
                submitLabel="Reject"
                submitVariant="danger"
              >
                <Textarea id={`remarks-${w.workerId}`} label="Remarks for the worker" name="remarks" required maxLength={500} />
              </ActionForm>
            </div>
          </Card>
        ))
      )}
    </DashboardShell>
  )
}
