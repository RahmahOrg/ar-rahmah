/* "Senarai data" blocks owned by the ketelusan porting agent (BUILD-NOTES §14). Usable on any page.
 * One file per block in src/blocks/data/<name>.ts, listed here. Only the ketelusan agent edits this file. */
import type { Block } from 'payload'
import { ReportsBlock } from './reports'

export const DATA_BLOCKS_KETELUSAN: Block[] = [ReportsBlock]
