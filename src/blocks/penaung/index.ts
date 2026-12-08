/* Area "penaung": blocks that belong to the /penaung page (BUILD-NOTES §14), in picker order.
 * The tier cards are a "Senarai data" block (src/blocks/data/tiers.ts) so they can go on any page. */
import type { Block } from 'payload'
import { PenaungBenefitsBlock } from './benefits'
import { PenaungFormBlock } from './form'
import { PenaungPosterBlock } from './poster'
import { PenaungRolesBlock } from './roles'
import { PenaungSummaryBlock } from './summary'

export const PENAUNG_BLOCKS: Block[] = [PenaungPosterBlock, PenaungSummaryBlock, PenaungRolesBlock, PenaungBenefitsBlock, PenaungFormBlock]
