/* Area "berita": blocks that belong to the /berita page (BUILD-NOTES §14). Owner: the berita porting agent.
 * One file per block in this folder, listed here in picker order. */
import type { Block } from 'payload'
import { BeritaListBlock } from './list'

export const BERITA_BLOCKS: Block[] = [BeritaListBlock]
