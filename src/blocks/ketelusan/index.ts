/* Area "ketelusan": blocks that belong to the /ketelusan page (BUILD-NOTES §14). Owner: the ketelusan porting agent.
 * /ketelusan = common "page-head" + "data-spending" (chart only) + "ketelusan-areas" + "data-reports". */
import type { Block } from 'payload'
import { KetelusanAreasBlock } from './areas'

export const KETELUSAN_BLOCKS: Block[] = [KetelusanAreasBlock]
