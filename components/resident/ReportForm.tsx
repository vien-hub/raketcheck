import { Flag } from 'lucide-react'
import { ActionForm, Select, Textarea } from '@/components/ui'
import { fileReport } from '@/lib/data/reports-actions'
import { REPORT_REASONS, type ReportReason } from '@/lib/domain/reports'
import type { ReportTarget } from '@/lib/domain/enums'

// S7/A7 "Click Report and select a reason". Collapsed by default so it does not compete with booking.
export function ReportForm({
  targetType,
  targetId,
  label,
  defaultReason,
}: {
  targetType: ReportTarget
  targetId: string
  label: string
  defaultReason?: ReportReason
}) {
  return (
    <details className="text-sm">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[13px] text-muted-foreground hover:text-danger">
        <Flag className="size-3.5" aria-hidden="true" />
        {label}
      </summary>
      <ActionForm
        action={fileReport}
        hidden={{ targetType, targetId }}
        submitLabel="Send report"
        submitVariant="danger"
        pendingLabel="Sending…"
        className="mt-3"
      >
        <Select
          id={`reason-${targetId}`}
          label="Reason"
          name="reason"
          defaultValue={defaultReason}
          options={REPORT_REASONS.map((r) => ({ value: r, label: r }))}
        />
        <Textarea id={`details-${targetId}`} label="Details (optional)" name="details" maxLength={400} />
      </ActionForm>
    </details>
  )
}
