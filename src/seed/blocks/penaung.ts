/* /penaung → system page "penaung" (BUILD-NOTES §14). Reads the old "penaung-page" global (every text on the page) and
 * builds the layout: poster, summary, roles, tiers (data-tiers), benefits, form. The tiers themselves stay in the
 * "tiers" collection; phone/e-mail stay in Tetapan. */
import { penaungPage as D } from '../data'
import type { SystemPageMapper } from './types'
import { mediaId, readOldGlobal, stripIds } from './types'

export const mapPenaung: SystemPageMapper = async (payload) => {
  const g = await readOldGlobal(payload, 'penaung-page')
  return {
    meta_description: 'Program Penaung Dakwah: kerjasama Smart Partnership untuk dakwah kepada komuniti Orang Bukit di Phayao dan Chiang Rai.',
    footer_quote: g.footer_quote || null,
    footer_quote_cite: g.footer_quote_cite || null,
    // Required headings fall back to the seed text (data.ts) only if the global is empty; today every value is set.
    layout: [
      {
        blockType: 'penaung-poster',
        anchor: null,
        heading: g.hero_title || D.hero_title,
        lead: g.hero_lead || null,
        image: mediaId(g.hero_photo), // null → the block shows /assets/dakwah.jpg, like the old route
        buttons: [
          { label: 'Nyatakan minat', style: 'gold', link_type: 'custom', url: '#daftar' },
          { label: 'Lihat kategori', style: 'line', link_type: 'custom', url: '#kategori' },
        ],
      },
      {
        blockType: 'penaung-summary',
        anchor: null,
        heading: g.partnership_title || null,
        paragraphs: stripIds(g.partnership_paragraphs),
        problems_title: g.problems_title || null,
        problems: stripIds(g.problems),
        closer: g.problems_closer || null,
      },
      {
        blockType: 'penaung-roles',
        anchor: null,
        heading: g.roles_title || D.roles_title,
        roles: stripIds(g.roles),
      },
      {
        blockType: 'data-tiers',
        anchor: 'kategori',
        heading: g.tiers_title || D.tiers_title,
        lead: g.tiers_lead || null,
        quote: g.quote || null,
      },
      {
        blockType: 'penaung-benefits',
        anchor: null,
        heading: g.benefits_title || D.benefits_title,
        benefits: stripIds(g.benefits),
      },
      {
        blockType: 'penaung-form',
        anchor: 'daftar',
        heading: g.form_title || D.form_title,
        lead: g.form_lead || null,
        contact_role: g.contact_role || null,
        contact_name: g.contact_name || null,
        note: g.form_note || null,
        pdpa_text: g.pdpa_text || null,
        undecided_option: g.undecided_option || null,
        done_text: g.done_text || null,
      },
    ],
  }
}
