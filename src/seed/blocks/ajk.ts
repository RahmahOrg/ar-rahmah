/* /ajk → system page "ajk". Reads the old "ajk-page" global (title, lead, ajk_title, penasihat_title).
 * Members stay in the committee collection; the data-committee blocks fetch them at render time. */
import type { SystemPageMapper } from './types'
import { readOldGlobal } from './types'

export const mapAjk: SystemPageMapper = async (payload) => {
  const g = await readOldGlobal(payload, 'ajk-page')
  return {
    meta_description: 'Barisan AJK Tertinggi dan penasihat Pertubuhan Ar Rahmah Malaysia.',
    layout: [
      // Same fallbacks as the old route, so an empty global still gives today's page.
      { blockType: 'page-head', heading: g.title || 'AJK Tertinggi & Penasihat', lead: g.lead || null },
      { blockType: 'data-committee', anchor: 'ajk', group: 'ajk', heading: g.ajk_title || 'AJK Tertinggi Ar Rahmah Malaysia' },
      { blockType: 'data-committee', anchor: 'penasihat', group: 'penasihat', heading: g.penasihat_title || 'Penasihat Ar Rahmah' },
    ],
  }
}
