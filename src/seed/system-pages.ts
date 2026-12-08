/* Create / rebuild the 5 system pages (BUILD-NOTES §14) from today's content. Used by `pnpm migrate:blocks`
 * (src/seed/migrate-to-blocks.ts) and at the end of `pnpm seed`.
 *
 * Idempotent: a system page that already exists is kept as it is (admin edits are never overwritten) unless
 * `force` is set, which rebuilds its layout from the old globals again.
 */
import type { Payload } from 'payload'
import { SYSTEM_KEYS, SYSTEM_PAGES, type SystemKey } from '../lib/system-pages'
import { MAPPERS } from './blocks'

export type MigrateOptions = {
  /** Rebuild layout/meta of existing system pages from the old globals. */
  force?: boolean
  /** Only these pages (default: all five). */
  only?: SystemKey[]
  /** Print what would be written, write nothing. */
  dry?: boolean
  log?: (...a: unknown[]) => void
}

export async function migrateToBlocks(payload: Payload, opts: MigrateOptions = {}): Promise<{ failed: SystemKey[] }> {
  const log = opts.log ?? ((...a: unknown[]) => console.log('[blocks]', ...a))
  const failed: SystemKey[] = []
  for (const key of opts.only?.length ? opts.only : SYSTEM_KEYS) {
    const info = SYSTEM_PAGES[key]
    try {
      const seed = await MAPPERS[key](payload)
      if (!seed) {
        log(key, 'mapper returned nothing, skipped')
        continue
      }
      const content = {
        layout: seed.layout,
        meta_description: seed.meta_description ?? null,
        footer_quote: seed.footer_quote ?? null,
        footer_quote_cite: seed.footer_quote_cite ?? null,
      }
      if (opts.dry) {
        log(key, 'dry run:\n' + JSON.stringify(content, null, 2))
        continue
      }

      const existing = (
        await payload.find({ collection: 'pages', where: { system_key: { equals: key } }, draft: true, depth: 0, limit: 1, pagination: false, overrideAccess: true })
      ).docs[0]

      if (existing) {
        if (!opts.force) {
          log(key, `exists (id ${existing.id}), kept. Use --force to rebuild it from the old globals.`)
          continue
        }
        await payload.update({
          collection: 'pages',
          id: existing.id,
          data: { ...content, _status: 'published' },
          overrideAccess: true,
          context: { allowSystemPage: true },
        })
        log(key, `rebuilt (id ${existing.id}, --force)`)
        continue
      }

      const clash = (
        await payload.find({ collection: 'pages', where: { slug: { equals: info.slug } }, draft: true, depth: 0, limit: 1, pagination: false, overrideAccess: true })
      ).docs[0]
      if (clash) {
        log(key, `WARNING: a normal page already uses the slug "${info.slug}" (id ${clash.id}). Rename it, then run again.`)
        failed.push(key)
        continue
      }

      const doc = await payload.create({
        collection: 'pages',
        data: { title: info.title, slug: info.slug, system_key: key, ...content, _status: 'published', createdAt: info.createdAt },
        overrideAccess: true,
        context: { allowSystemPage: true },
      })
      log(key, `created (id ${doc.id}, ${seed.layout.length} blocks)`)
    } catch (err) {
      failed.push(key)
      log(key, 'FAILED:', err instanceof Error ? err.message : err)
      const data = (err as { data?: unknown })?.data
      if (data) log(key, JSON.stringify(data))
    }
  }
  return { failed }
}
