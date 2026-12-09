import { isOneOf, type Role } from './enums'
import { passwordProblem } from '@/lib/auth/password-policy'

// Server-side validation of Activity Diagram A1 ("required fields, formats; role must be Resident or
// Skilled Worker"). Administrators are never self-registered: they are provisioned by the head administrator.

export const SELF_REGISTER_ROLES = ['RESIDENT', 'SKILLED_WORKER'] as const satisfies readonly Role[]
export type SelfRegisterRole = (typeof SELF_REGISTER_ROLES)[number]

export type RegistrationInput = {
  role: SelfRegisterRole
  fullName: string
  contactNumber: string
  purokZone: string
  email: string
  password: string
}

export type RegistrationResult =
  | { ok: true; value: RegistrationInput }
  | { ok: false; errors: Partial<Record<keyof RegistrationInput, string>> }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Philippine mobile number: 09XXXXXXXXX or +639XXXXXXXXX (spaces and dashes are ignored).
const PH_MOBILE = /^(09|\+639)\d{9}$/

export function normalizeContactNumber(value: string): string {
  return value.replace(/[\s-]/g, '')
}

export function validateRegistration(raw: Record<string, unknown>): RegistrationResult {
  const text = (k: string) => (typeof raw[k] === 'string' ? (raw[k] as string).trim() : '')
  const errors: Partial<Record<keyof RegistrationInput, string>> = {}

  const role = text('role')
  if (!isOneOf(SELF_REGISTER_ROLES, role)) errors.role = 'Choose Resident or Skilled Worker.'

  const fullName = text('fullName').replace(/\s+/g, ' ')
  if (fullName.length < 2 || fullName.length > 120) errors.fullName = 'Enter your full name.'

  const contactNumber = normalizeContactNumber(text('contactNumber'))
  if (!PH_MOBILE.test(contactNumber)) errors.contactNumber = 'Enter a mobile number like 09171234567.'

  const purokZone = text('purokZone')
  if (purokZone.length < 1 || purokZone.length > 60) errors.purokZone = 'Enter your purok or zone.'

  const email = text('email').toLowerCase()
  if (!EMAIL.test(email) || email.length > 254) errors.email = 'Enter a valid email address.'

  const password = typeof raw.password === 'string' ? raw.password : ''
  const pw = passwordProblem(password)
  if (pw) errors.password = pw

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return {
    ok: true,
    value: { role: role as SelfRegisterRole, fullName, contactNumber, purokZone, email, password },
  }
}
