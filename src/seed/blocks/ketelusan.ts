/* /ketelusan → system page "ketelusan". Reads the old "transparency" global (page_title, spending_lead, areas_*, reports_*).
 * Spending rows and PDF reports stay in their collections; data-spending / data-reports fetch them at render time.
 * spending_title and trust_* are home texts: the home mapper reads them, not this one. */
import type { SystemPageMapper } from './types'
import { readOldGlobal, stripIds } from './types'

export const mapKetelusan: SystemPageMapper = async (payload) => {
  const t = await readOldGlobal(payload, 'transparency')
  return {
    meta_description: 'Perbelanjaan tahunan, pecahan agihan dana dan laporan rasmi Pertubuhan Ar Rahmah Malaysia.',
    layout: [
      // Same fallbacks as the old route, so an empty global still gives today's page.
      {
        blockType: 'page-head',
        anchor: 'ketelusan',
        heading: t.page_title || 'Perbelanjaan Tahunan & Laporan Rasmi',
        lead: t.spending_lead || null,
        buttons: [{ label: 'Kembali ke Utama', style: 'line', link_type: 'custom', url: '/' }],
      },
      // Chart only: no heading / lead / "bawah carta" / trust box (those are the home #ketelusan variant).
      // heading null = chart only (the block's default heading is for NEW blocks added in the admin).
      { blockType: 'data-spending', heading: null },
      {
        blockType: 'ketelusan-areas',
        anchor: 'agihan',
        heading: t.areas_title || 'Ke mana dana disalurkan',
        lead: t.areas_lead || null,
        areas: stripIds(t.areas),
      },
      {
        blockType: 'data-reports',
        anchor: 'laporan', // footer link /ketelusan#laporan depends on it
        heading: t.reports_title || 'Laporan untuk dimuat turun',
        lead: t.reports_lead || null,
        caption: t.reports_caption || null,
      },
    ],
  }
}
