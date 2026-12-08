/* "Senarai data" blocks owned by the penaung porting agent (BUILD-NOTES §14). Usable on any page.
 * One file per block in src/blocks/data/<name>.ts, listed here. Only the penaung agent edits this file. */
import type { Block } from 'payload'
import { TiersBlock } from './tiers'

export const DATA_BLOCKS_PENAUNG: Block[] = [TiersBlock]
