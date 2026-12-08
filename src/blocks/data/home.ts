/* "Senarai data" blocks owned by the home porting agent (BUILD-NOTES §14). Usable on any page.
 * One file per block in src/blocks/data/<name>.ts, listed here. Only the home agent edits this file.
 * data-spending was pre-built by the framework agent (shared contract with /ketelusan): keep its slug and field names. */
import type { Block } from 'payload'
import { CampaignsHomeBlock } from './campaigns-home'
import { CentresBlock } from './centres'
import { SpendingBlock } from './spending'

export const DATA_BLOCKS_HOME: Block[] = [CentresBlock, SpendingBlock, CampaignsHomeBlock]
