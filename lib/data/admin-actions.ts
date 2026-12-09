'use server'

import { DEMO_NOTICE, isDemoMode } from '@/lib/demo/mode'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getAdminClientForHeadAdmin } from '@/lib/supabase/admin'
import { getCurrentProfile } from '@/lib/auth/session'
import { passwordProblem } from '@/lib/auth/password-policy'
import { ACCOUNT_STATUSES, isOneOf, ROLES } from '@/lib/domain/enums'
import { normalizeContactNumber } from '@/lib/domain/registration'
import { done, fail, type ActionState } from './action-state'
import { friendlyDbError } from './db-errors'

async function requireAdmin() {
  const profile = await getCurrentProfile()
  return profile && profile.role === 'ADMINISTRATOR' ? profile : null
}

// S3/A3 Approve or Reject Registration (Administrator.reviewRegistration(workerId, approve, remarks)).
export async function reviewRegistration(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  if (!(await requireAdmin())) return fail('Only administrators can review registrations.')
  const workerId = String(form.get('workerId') ?? '')
  const approve = form.get('decision') === 'approve'
  const remarks = String(form.get('remarks') ?? '').trim().slice(0, 500)
  if (!approve && !remarks) return fail('Enter the reason for rejecting, so the worker knows what to fix.')

  const supabase = await createClient()
  const { error } = await supabase
    .from('skilled_workers')
    .update({ verification_status: approve ? 'APPROVED' : 'REJECTED', verification_remarks: remarks || null })
    .eq('worker_id', workerId)
  if (error) return fail(friendlyDbError(error))

  revalidatePath('/admin', 'layout')
  return done(approve ? 'Approved. The worker is now listed as Barangay-Verified.' : 'Rejected. The worker can see your remarks.')
}

// S7/A7 Review Reports -> Dismiss, or Suspend Account <<extend>> [violation confirmed].
export async function resolveReport(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  if (!(await requireAdmin())) return fail('Only administrators can resolve reports.')
  const reportId = String(form.get('reportId') ?? '')
  const decision = String(form.get('decision') ?? '')
  const note = String(form.get('note') ?? '').trim().slice(0, 500)
  if (decision !== 'dismiss' && decision !== 'suspend') return fail('Choose dismiss or suspend.')

  const supabase = await createClient()
  if (decision === 'suspend') {
    const { data: subject, error: sErr } = await supabase.rpc('report_subject', { p_report: reportId })
    if (sErr || !subject) return fail('We could not find the account this report is about.')
    const { error } = await supabase.from('profiles').update({ account_status: 'SUSPENDED' }).eq('user_id', subject)
    if (error) return fail(friendlyDbError(error))
  }

  const { error } = await supabase
    .from('reports')
    .update({
      status: decision === 'suspend' ? 'RESOLVED' : 'DISMISSED',
      resolution: note || (decision === 'suspend' ? 'Violation confirmed; account suspended.' : 'No violation found.'),
    })
    .eq('report_id', reportId)
  if (error) return fail(friendlyDbError(error))

  revalidatePath('/admin', 'layout')
  return done(decision === 'suspend' ? 'Account suspended and report resolved.' : 'Report dismissed.')
}

// S8 Manage User Accounts (Administrator.manageAccount(userId, status)).
export async function manageAccount(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  if (!(await requireAdmin())) return fail('Only administrators can manage accounts.')
  const userId = String(form.get('userId') ?? '')
  const status = String(form.get('status') ?? '')
  if (!isOneOf(ACCOUNT_STATUSES, status)) return fail('Choose a valid account status.')

  const supabase = await createClient()
  const { error } = await supabase.from('profiles').update({ account_status: status }).eq('user_id', userId)
  if (error) return fail(friendlyDbError(error))
  revalidatePath('/admin/users')
  return done('Account status updated.')
}

// S8 Assign User Roles (Administrator.assignRole(userId, role)).
export async function assignRole(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  if (!(await requireAdmin())) return fail('Only administrators can assign roles.')
  const userId = String(form.get('userId') ?? '')
  const role = String(form.get('role') ?? '')
  if (!isOneOf(ROLES, role)) return fail('Choose a valid role.')

  const supabase = await createClient()
  const { error } = await supabase.from('profiles').update({ role }).eq('user_id', userId)
  if (error) return fail(friendlyDbError(error))
  revalidatePath('/admin/users')
  return done('Role updated.')
}

// UC1 Provision Administrator Account <<extend>> Manage User Accounts [head Administrator].
// Creating an Auth user needs the server-side admin key, so this is the one place it is used.
export async function provisionAdministrator(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (isDemoMode()) return fail(DEMO_NOTICE)
  const ctx = await getAdminClientForHeadAdmin().catch(() => null)
  if (!ctx) return fail('Only the head administrator can provision administrator accounts.')

  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const fullName = String(form.get('fullName') ?? '').trim()
  const contactNumber = normalizeContactNumber(String(form.get('contactNumber') ?? ''))
  const password = String(form.get('password') ?? '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.')
  if (fullName.length < 2) return fail('Enter the full name.')
  if (!/^(09|\+639)\d{9}$/.test(contactNumber)) return fail('Enter a mobile number like 09171234567.')
  const pw = passwordProblem(password)
  if (pw) return fail(pw)

  const { error } = await ctx.admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, contact_number: contactNumber, purok_zone: 'Barangay Hall', role: 'ADMINISTRATOR' },
    app_metadata: { provisioned: true, provisioned_by: ctx.profile.id },
  })
  if (error) return fail(error.status === 422 ? 'That email is already registered.' : 'We could not create the account.')

  revalidatePath('/admin/users')
  return done(`Administrator account created for ${email}.`)
}
