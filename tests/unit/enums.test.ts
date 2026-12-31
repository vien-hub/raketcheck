import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ACCOUNT_STATUSES,
  BOOKING_STATUSES,
  DOCUMENT_LABEL,
  DOCUMENT_TYPES,
  humanize,
  REPORT_STATUSES,
  REPORT_TARGETS,
  ROLE_LABEL,
  ROLES,
  TRADE_CATEGORIES,
  TRADE_LABEL,
  VERIFICATION_STATUSES,
} from '@/lib/domain/enums'

// The C1 enumerations must match the Postgres enum types in schema.sql exactly (lib/domain/enums.ts header).
const schema = readFileSync(join(__dirname, '../../docs/database/schema.sql'), 'utf8')

function postgresEnum(name: string): string[] {
  const match = schema.match(new RegExp(`CREATE TYPE public\\.${name}\\s+AS ENUM \\(([^)]*)\\)`))
  if (!match) throw new Error(`enum ${name} not found in schema.sql`)
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
}

describe('C1 enumerations match schema.sql', () => {
  it.each([
    ['user_role', ROLES],
    ['account_status', ACCOUNT_STATUSES],
    ['verification_status', VERIFICATION_STATUSES],
    ['trade_category', TRADE_CATEGORIES],
    ['booking_status', BOOKING_STATUSES],
    ['report_status', REPORT_STATUSES],
    ['report_target', REPORT_TARGETS],
    ['document_type', DOCUMENT_TYPES],
  ] as const)('%s', (name, values) => {
    expect(postgresEnum(name)).toEqual([...values])
  })
})

describe('labels', () => {
  it('has a label for every role, trade and document type', () => {
    expect(Object.keys(ROLE_LABEL).sort()).toEqual([...ROLES].sort())
    expect(Object.keys(TRADE_LABEL).sort()).toEqual([...TRADE_CATEGORIES].sort())
    expect(Object.keys(DOCUMENT_LABEL).sort()).toEqual([...DOCUMENT_TYPES].sort())
  })

  it('humanizes enum values for badges', () => {
    expect(humanize('PENDING')).toBe('Pending')
    expect(humanize('SKILLED_WORKER')).toBe('Skilled worker')
  })
})
