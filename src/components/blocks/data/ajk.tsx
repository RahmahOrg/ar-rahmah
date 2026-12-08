/* Components of the "Senarai data" blocks owned by the ajk port (src/blocks/data/ajk.ts). */
import type { BlockMap } from '../types'
import { Committee } from './Committee'

export const DATA_BLOCK_COMPONENTS_AJK: BlockMap = {
  'data-committee': Committee,
}
