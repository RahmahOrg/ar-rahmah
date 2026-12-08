/* Page-builder blocks for the "pages" collection (field "layout"), combined from the area folders (BUILD-NOTES §14).
 * Rendered by src/components/RenderBlocks.tsx through the matching component maps in src/components/blocks/<area>.
 * Do not add blocks here: add them to their area's index.ts. */
import type { Block } from 'payload'
import { AJK_BLOCKS } from './ajk'
import { BERITA_BLOCKS } from './berita'
import { COMMON_BLOCKS } from './common'
import { DATA_BLOCKS } from './data'
import { HOME_BLOCKS } from './home'
import { KETELUSAN_BLOCKS } from './ketelusan'
import { PENAUNG_BLOCKS } from './penaung'

export { BLOCK_GROUP, defineBlock } from './shared'

export const PAGE_BLOCKS: Block[] = [
  ...COMMON_BLOCKS,
  ...HOME_BLOCKS,
  ...PENAUNG_BLOCKS,
  ...KETELUSAN_BLOCKS,
  ...AJK_BLOCKS,
  ...BERITA_BLOCKS,
  ...DATA_BLOCKS,
]

/** Block slugs that act as a page top (hero / title band); see defineBlock({ pageTop }). */
export const PAGE_TOP_BLOCKS: ReadonlySet<string> = new Set(PAGE_BLOCKS.filter((b) => b.custom?.pageTop).map((b) => b.slug))

// Two agents must never pick the same slug: fail loudly at config load.
{
  const seen = new Set<string>()
  for (const b of PAGE_BLOCKS) {
    if (seen.has(b.slug)) throw new Error(`Duplicate page-builder block slug "${b.slug}" (src/blocks)`)
    seen.add(b.slug)
  }
}
