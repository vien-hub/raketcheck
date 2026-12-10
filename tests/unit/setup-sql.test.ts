import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildSetupSql } from '../../scripts/build-setup-sql.mjs'

describe('docs/database/setup.sql', () => {
  it('is up to date with schema, triggers, rls and storage (run npm run db:setup-file)', () => {
    const onDisk = readFileSync(join(__dirname, '..', '..', 'docs', 'database', 'setup.sql'), 'utf8')
    expect(onDisk).toBe(buildSetupSql())
  })
})
