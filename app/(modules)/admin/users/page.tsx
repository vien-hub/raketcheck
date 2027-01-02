import { Search, UserPlus } from 'lucide-react'
import DashboardShell from '@/components/layout/DashboardShell'
import {
  ActionForm,
  Avatar,
  buttonClass,
  Card,
  CardHeader,
  CouldNotLoad,
  EmptyRow,
  Input,
  Select,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui'
import { requireRole } from '@/lib/auth/session'
import { assignRole, manageAccount, provisionAdministrator } from '@/lib/data/admin-actions'
import { listUsers } from '@/lib/data/admin'
import { ACCOUNT_STATUSES, humanize, ROLE_LABEL, ROLES } from '@/lib/domain/enums'

// S8/A9 Manage User Accounts and Assign User Roles; Provision Administrator Account (head administrator only).
export default async function UsersPage({ searchParams }: PageProps<'/admin/users'>) {
  const profile = await requireRole('ADMINISTRATOR')
  const { q } = await searchParams
  const search = typeof q === 'string' ? q : ''
  const users = await listUsers(search)
  // Only the head administrator may grant the administrator role (enforced again by the database).
  const roleOptions = ROLES.filter((r) => r !== 'ADMINISTRATOR' || profile.isHeadAdmin).map((r) => ({ value: r, label: ROLE_LABEL[r] }))

  return (
    <DashboardShell profile={profile} title="Users" subtitle="Activate, deactivate or suspend accounts and assign roles.">
      <form role="search" className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-80">
          <Input label="Search name or email" name="q" defaultValue={search} />
        </div>
        <button className={buttonClass('outline')}>
          <Search aria-hidden="true" />
          Search
        </button>
      </form>

      {!users ? (
        <CouldNotLoad what="the users" />
      ) : (
        <Card className="overflow-hidden p-0 sm:p-0">
          <Table label="Users" minWidth="min-w-[1040px]">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Change status</TableHead>
                <TableHead>Change role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 && <EmptyRow colSpan={5}>No users found.</EmptyRow>}
              {users.map((u) => {
                const self = u.userId === profile.id
                return (
                  <TableRow key={u.userId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar name={u.fullName} className="size-8 text-xs" />
                        <div className="min-w-0">
                          <p className="font-medium">{u.fullName}</p>
                          <p className="text-[13px] text-muted-foreground">
                            {u.email} · {u.purokZone}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{ROLE_LABEL[u.role]}</TableCell>
                    <TableCell>
                      <StatusBadge status={u.accountStatus} />
                    </TableCell>
                    <TableCell>
                      {self ? (
                        <span className="text-[13px] text-muted-foreground">Your account</span>
                      ) : (
                        <ActionForm inline action={manageAccount} hidden={{ userId: u.userId }} submitLabel="Apply" submitVariant="outline" className="w-60 flex-row flex-wrap items-center gap-2 [&_label]:sr-only [&_select]:h-10 [&_select]:w-36 [&>p]:basis-full [&>p]:empty:hidden">
                          <Select
                            id={`status-${u.userId}`}
                            label={`Status of ${u.fullName}`}
                            name="status"
                            defaultValue={u.accountStatus}
                            options={ACCOUNT_STATUSES.map((s) => ({ value: s, label: humanize(s) }))}
                          />
                        </ActionForm>
                      )}
                    </TableCell>
                    <TableCell>
                      {self || (u.role === 'ADMINISTRATOR' && !profile.isHeadAdmin) ? (
                        <span className="text-[13px] text-muted-foreground">-</span>
                      ) : (
                        <ActionForm inline action={assignRole} hidden={{ userId: u.userId }} submitLabel="Apply" submitVariant="outline" className="w-76 flex-row flex-wrap items-center gap-2 [&_label]:sr-only [&_select]:h-10 [&_select]:w-52 [&>p]:basis-full [&>p]:empty:hidden">
                          <Select id={`role-${u.userId}`} label={`Role of ${u.fullName}`} name="role" defaultValue={u.role} options={roleOptions} />
                        </ActionForm>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {profile.isHeadAdmin && (
        <Card>
          <CardHeader title="Provision an administrator account" icon={UserPlus} />
          <ActionForm action={provisionAdministrator} submitLabel="Create administrator" pendingLabel="Creating…" className="max-w-lg">
            <Input label="Full name" name="fullName" required />
            <Input label="Email" name="email" type="email" required />
            <Input label="Mobile number" name="contactNumber" type="tel" placeholder="09171234567" required />
            <Input label="Temporary password" name="password" type="password" autoComplete="new-password" required hint="Share it in person; they can change it with Forgot password." />
          </ActionForm>
        </Card>
      )}
    </DashboardShell>
  )
}
