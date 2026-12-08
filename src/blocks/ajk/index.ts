/* Area "ajk": blocks that belong only to /ajk (BUILD-NOTES §14).
 * /ajk needs none of its own: it is built from the common "page-head" block and the "data-committee" list block
 * (src/blocks/data/committee.ts), which can be placed on any page. Kept as an (empty) area so the pattern is uniform. */
import type { Block } from 'payload'

export const AJK_BLOCKS: Block[] = []
