/* Area "data": slug → component for every "Senarai data" block, combined from data/<owner>.tsx. Do not edit. */
import type { BlockMap } from '../types'
import { DATA_BLOCK_COMPONENTS_AJK } from './ajk'
import { DATA_BLOCK_COMPONENTS_BERITA } from './berita'
import { DATA_BLOCK_COMPONENTS_HOME } from './home'
import { DATA_BLOCK_COMPONENTS_KETELUSAN } from './ketelusan'
import { DATA_BLOCK_COMPONENTS_PENAUNG } from './penaung'

export const DATA_BLOCK_COMPONENTS: BlockMap = {
  ...DATA_BLOCK_COMPONENTS_HOME,
  ...DATA_BLOCK_COMPONENTS_KETELUSAN,
  ...DATA_BLOCK_COMPONENTS_PENAUNG,
  ...DATA_BLOCK_COMPONENTS_AJK,
  ...DATA_BLOCK_COMPONENTS_BERITA,
}
