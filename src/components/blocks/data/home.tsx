/* Components of the "Senarai data" blocks owned by the home porting agent (src/blocks/data/home.ts). Only that agent edits this file. */
import type { BlockMap } from '../types'
import { CampaignsHome } from './CampaignsHome'
import { Centres } from './Centres'
import { Spending } from './Spending'

export const DATA_BLOCK_COMPONENTS_HOME: BlockMap = {
  'data-centres': Centres,
  'data-spending': Spending,
  'data-campaigns-home': CampaignsHome,
}
