/* Area "ketelusan": block slug → component (BUILD-NOTES §14). One file per block component in this folder, mapped here.
 * Must have exactly the slugs of src/blocks/ketelusan/index.ts. */
import type { BlockMap } from '../types'
import { Areas } from './Areas'

export const KETELUSAN_BLOCK_COMPONENTS: BlockMap = {
  'ketelusan-areas': Areas,
}
