import { ActionForm, Select, Textarea } from '@/components/ui'
import { fileReport } from '@/lib/data/reports-actions'
import { REPORT_REASONS } from '@/lib/domain/reports'
import type { ReportTarget } from '@/lib/domain/enums'

// S7/A7 "Click Report and select a reason". Collapsed by default so it does not compete with booking.
export function ReportForm({ targetType, targetId, label }: { targetType: ReportTarget; targetId: string; label: string }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted hover:text-foreground">{label}</summary>
      <ActionForm
        action={fileReport}
        hidden={{ targetType, targetId }}
        submitLabel="Send report"
        submitVariant="danger"
        pendingLabel="Sending…"
        className="mt-3"
      >
        <Select label="Reason" name="reason" options={REPORT_REASONS.map((r) => ({ value: r, label: r }))} />
        <Textarea label="Details (optional)" name="details" maxLength={400} />
      </ActionForm>
    </details>
  )
}
