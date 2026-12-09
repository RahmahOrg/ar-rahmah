/**
 * Bring the SQLite database schema in step with the Payload config (BUILD-NOTES §15.4). Runs before `next build`
 * (package.json "build"), so every deploy updates the server database before the new release goes live.
 *
 * Why: Payload only auto-updates ("pushes") the schema in dev mode. On the server Next runs in production mode,
 * so new collections/fields would otherwise be missing tables/columns.
 *
 * Safety:
 * - copies the database to <db folder>/backups/ first (keeps the newest 10),
 * - refuses to apply anything Drizzle flags as data loss (exit 1, so the deploy stops and the old release stays live),
 * - prints every SQL statement it runs,
 * - runs the statements itself instead of Drizzle's apply(): Drizzle Kit sometimes lists the same CREATE INDEX twice
 *   when it rebuilds a table (the BUILD-NOTES §13 bug, "index … already exists"). That one error is skipped; any other
 *   error stops the deploy.
 */
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from '@payload-config'

const KEEP = 10

function backup(): void {
  const uri = process.env.DATABASE_URI || 'file:./ar-rahmah.db'
  const file = path.resolve(uri.replace(/^file:/, ''))
  if (!fs.existsSync(file)) {
    console.log(`[schema] no database at ${file} yet; nothing to back up`)
    return
  }
  const dir = path.join(path.dirname(file), 'backups')
  fs.mkdirSync(dir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const dest = path.join(dir, `${path.basename(file, '.db')}-${stamp}.db`)
  fs.copyFileSync(file, dest)
  console.log(`[schema] backup: ${dest}`)
  const old = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.db'))
    .sort()
    .reverse()
    .slice(KEEP)
  for (const f of old) fs.rmSync(path.join(dir, f))
}

backup()
const payload = await getPayload({ config })
type Kit = { pushSchema: (schema: unknown, drizzle: unknown) => Promise<{ hasDataLoss: boolean; warnings: string[]; statementsToExecute: string[]; apply: () => Promise<void> }> }
type Db = {
  requireDrizzleKit: () => Kit
  schema: unknown
  drizzle: unknown
  execute: (a: { drizzle: unknown; raw: string }) => Promise<unknown>
}
const db = payload.db as unknown as Db
const { pushSchema } = db.requireDrizzleKit()

const errText = (e: unknown): string => {
  const parts: string[] = []
  let cur: unknown = e
  while (cur && parts.length < 5) {
    parts.push(String((cur as Error).message ?? cur))
    cur = (cur as { cause?: unknown }).cause
  }
  return parts.join(' | ')
}

// Adding a relation column to an existing table cannot add its foreign key in SQLite, so Drizzle rebuilds that table
// on the next pass. Loop (max 3 passes) until nothing is left, so one deploy finishes the job.
for (let pass = 1; pass <= 3; pass++) {
  const { hasDataLoss, warnings, statementsToExecute } = await pushSchema(db.schema, db.drizzle)
  if (!statementsToExecute.length) {
    console.log(pass === 1 ? '[schema] already up to date' : '[schema] up to date')
    process.exit(0)
  }
  console.log(`[schema] pass ${pass}: ${statementsToExecute.length} change(s):\n  ${statementsToExecute.join('\n  ')}`)
  if (warnings.length) console.log(`[schema] warnings:\n  ${warnings.join('\n  ')}`)
  if (hasDataLoss) {
    console.error('[schema] STOP: these changes could delete data. Nothing applied in this pass. Fix by hand (see BUILD-NOTES §15.4).')
    process.exit(1)
  }
  let skipped = 0
  for (const statement of statementsToExecute) {
    try {
      await db.execute({ drizzle: db.drizzle, raw: statement })
    } catch (e) {
      if (/^\s*CREATE\s+(UNIQUE\s+)?INDEX/i.test(statement) && /already exists/i.test(errText(e))) {
        skipped++
        continue
      }
      console.error(`[schema] FAILED on: ${statement}\n${errText(e)}`)
      console.error('[schema] Restore the backup above if the database looks wrong.')
      process.exit(1)
    }
  }
  console.log(`[schema] pass ${pass} applied${skipped ? ` (${skipped} index(es) already existed, skipped)` : ''}`)
}
console.error('[schema] still not in step after 3 passes; check the output above.')
process.exit(1)
