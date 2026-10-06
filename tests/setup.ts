// Points the tests at the throwaway `coupon_test` Postgres schema (from
// .env.test.local) and refuses to run against anything else, so a test can
// never touch the live tables.
import fs from 'node:fs'
import path from 'node:path'

const file = path.resolve(__dirname, '..', '.env.test.local')
if (fs.existsSync(file)) {
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)="?(.*?)"?$/)
    if (m) process.env[m[1]] = m[2]
  }
}

if (!/[?&]schema=coupon_test\b/.test(process.env.DATABASE_URL ?? '')) {
  throw new Error('Refusing to run tests: DATABASE_URL must target the coupon_test schema (see .env.test.local).')
}
process.env.SESSION_SECRET ||= 'test-secret-test-secret-test-secret-123456'
