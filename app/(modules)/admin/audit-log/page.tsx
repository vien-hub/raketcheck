import DashboardShell from '@/components/layout/DashboardShell'
import { Card, CouldNotLoad, EmptyRow, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { AUDIT_PAGE_SIZE, getAuditLog } from '@/lib/data/admin'
import { humanize } from '@/lib/domain/enums'
import { formatDateTime } from '@/lib/utils'

// S9 View Audit Log (Administrator.viewAuditLog() : List<AuditLog>). Append-only; newest first.
export default async function AuditLogPage() {
  const profile = await requireRole('ADMINISTRATOR')
  const entries = await getAuditLog()

  return (
    <DashboardShell profile={profile} title="Audit Log" subtitle={`The latest ${AUDIT_PAGE_SIZE} changes. Entries cannot be edited or deleted.`}>
      {!entries ? (
        <CouldNotLoad what="the audit log" />
      ) : (
        <Card className="overflow-hidden p-0 sm:p-0">
          <Table label="Audit log" minWidth="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Record</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.length === 0 && <EmptyRow colSpan={5}>No entries yet.</EmptyRow>}
              {entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(e.performedAt)}</TableCell>
                  <TableCell>{e.actor}</TableCell>
                  <TableCell>{humanize(e.action)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {humanize(e.targetTable)}
                    {e.targetId && <span className="block font-mono text-[11px]">{e.targetId.slice(0, 8)}</span>}
                  </TableCell>
                  <TableCell className="font-mono text-[12px] text-muted-foreground">{JSON.stringify(e.details)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </DashboardShell>
  )
}
