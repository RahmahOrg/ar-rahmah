/* All block components, combined from the area maps (BUILD-NOTES §14). Do not add components here. */
import { AJK_BLOCK_COMPONENTS } from './ajk'
import { BERITA_BLOCK_COMPONENTS } from './berita'
import { COMMON_BLOCK_COMPONENTS } from './common'
import { DATA_BLOCK_COMPONENTS } from './data'
import { HOME_BLOCK_COMPONENTS } from './home'
import { KETELUSAN_BLOCK_COMPONENTS } from './ketelusan'
import { PENAUNG_BLOCK_COMPONENTS } from './penaung'
import type { BlockMap } from './types'

export const BLOCK_COMPONENTS: BlockMap = {
  ...COMMON_BLOCK_COMPONENTS,
  ...HOME_BLOCK_COMPONENTS,
  ...PENAUNG_BLOCK_COMPONENTS,
  ...KETELUSAN_BLOCK_COMPONENTS,
  ...AJK_BLOCK_COMPONENTS,
  ...BERITA_BLOCK_COMPONENTS,
  ...DATA_BLOCK_COMPONENTS,
}

export type { BlockComponent, BlockContext, BlockMap, BlockOf, BlockProps, LayoutBlock } from './types'
