import { describe, expect, it } from 'vitest'
import { validateRegistration } from '@/lib/domain/registration'
import { passwordProblem } from '@/lib/auth/password-policy'

const valid = {
  role: 'SKILLED_WORKER',
  fullName: '  Juan   Dela Cruz ',
  contactNumber: '0917-123-4567',
  purokZone: 'Purok 3',
  email: 'Juan@Example.test',
  password: 'kalye2026',
}

describe('registration (A1)', () => {
  it('normalizes a valid form', () => {
    const r = validateRegistration(valid)
    expect(r).toEqual({
      ok: true,
      value: { ...valid, fullName: 'Juan Dela Cruz', contactNumber: '09171234567', email: 'juan@example.test' },
    })
  })

  it('refuses the administrator role and bad fields', () => {
    const r = validateRegistration({ ...valid, role: 'ADMINISTRATOR', contactNumber: '12345', email: 'nope' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['contactNumber', 'email', 'role'])
  })

  it('accepts +639 numbers', () => {
    expect(validateRegistration({ ...valid, contactNumber: '+639171234567' }).ok).toBe(true)
  })
})

describe('password policy', () => {
  it('needs 8+ characters with a letter and a number', () => {
    expect(passwordProblem('short1')).not.toBeNull()
    expect(passwordProblem('lettersonly')).not.toBeNull()
    expect(passwordProblem('12345678')).not.toBeNull()
    expect(passwordProblem('kalye2026')).toBeNull()
  })
})
