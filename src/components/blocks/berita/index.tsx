/* Area "berita": block slug → component (BUILD-NOTES §14). One file per block component in this folder, mapped here.
 * Must have exactly the slugs of src/blocks/berita/index.ts. */
import type { BlockMap } from '../types'
import { BeritaList } from './NewsListPage'

export const BERITA_BLOCK_COMPONENTS: BlockMap = {
  'berita-list': BeritaList,
}
