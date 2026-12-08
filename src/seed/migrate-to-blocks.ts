/* Move the 5 core pages to blocks (BUILD-NOTES §14).
 *
 *   pnpm migrate:blocks                       create missing system pages from the old globals (existing ones are kept)
 *   pnpm migrate:blocks -- --force            also rebuild existing system pages from the old globals (drops admin edits!)
 *   pnpm migrate:blocks -- --only=ajk,home    only these pages
 *   pnpm migrate:blocks -- --dry              print the layouts, write nothing
 *
 * Stop the dev server first (one writer on SQLite) and back up ar-rahmah.db. A copy is also made next to the DB
 * (ar-rahmah.db.before-blocks-<time>) unless --dry.
 */
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isSystemKey } from '../lib/system-pages'
import { migrateToBlocks } from './system-pages'

const args = process.argv.slice(2)
const force = args.includes('--force')
const dry = args.includes('--dry')
const onlyArg = args.find((a) => a.startsWith('--only='))
const only = onlyArg ? onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(isSystemKey) : undefined

function backupDb() {
  const uri = process.env.DATABASE_URI || 'file:./ar-rahmah.db'
  if (!uri.startsWith('file:')) return
  const file = path.resolve(uri.slice('file:'.length))
  if (!fs.existsSync(file)) return
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const copy = `${file}.before-blocks-${stamp}`
  fs.copyFileSync(file, copy)
  console.log('[blocks] backup:', copy)
}

try {
  if (!dry) backupDb()
  const payload = await getPayload({ config })
  const { failed } = await migrateToBlocks(payload, { force, dry, only })
  console.log('[blocks]', failed.length ? `done with errors: ${failed.join(', ')}` : 'done')
  process.exit(failed.length ? 1 : 0)
} catch (err) {
  console.error(err)
  process.exit(1)
}
