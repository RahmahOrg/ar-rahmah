/* Area "penaung": block slug → component (BUILD-NOTES §14). One file per block component in this folder, mapped here.
 * Must have exactly the slugs of src/blocks/penaung/index.ts. */
import type { BlockMap } from '../types'
import { Benefits } from './Benefits'
import { Form } from './Form'
import { Poster } from './Poster'
import { Roles } from './Roles'
import { Summary } from './Summary'

export const PENAUNG_BLOCK_COMPONENTS: BlockMap = {
  'penaung-poster': Poster,
  'penaung-summary': Summary,
  'penaung-roles': Roles,
  'penaung-benefits': Benefits,
  'penaung-form': Form,
}
