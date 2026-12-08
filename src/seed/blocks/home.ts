/* / → system page "home" (BUILD-NOTES §14). Reads today's home content from the old globals and builds the same
 * 9 sections as blocks, so no text is lost:
 *   site-settings (hero_*, about_*, visi, chair_*)  → home-hero, home-about, home-vision
 *   stats                                           → home-about figures + asof, data-centres asof
 *   home-page (visi_caption, model_*, centres_*, spending_more_*, news_title, foot_quote*) → several blocks + page footer quote
 *   programmes → home-programmes; donation → home-donate; transparency (spending_*, trust_*) → data-spending
 * List data (centres, spending, news, campaigns) stays in its collections; the blocks fetch it at render time.
 * Fallbacks (`||`) are the old route's, so an empty global still gives today's page. Owner: the home porting agent. */
import type { SystemPageMapper } from './types'
import { mediaId, readOldGlobal, stripIds } from './types'

export const mapHome: SystemPageMapper = async (payload) => {
  const [s, home, stats, programmes, donation, t] = await Promise.all([
    readOldGlobal(payload, 'site-settings'),
    readOldGlobal(payload, 'home-page'),
    readOldGlobal(payload, 'stats'),
    readOldGlobal(payload, 'programmes'),
    readOldGlobal(payload, 'donation'),
    readOldGlobal(payload, 'transparency'),
  ])

  return {
    meta_description: 'Dakwah, pendidikan dan kebajikan untuk anak-anak mualaf dan masyarakat pedalaman di Utara Thailand sejak 2013.',
    footer_quote: home.foot_quote || null,
    footer_quote_cite: home.foot_quote_cite || null,
    layout: [
      {
        blockType: 'home-hero',
        anchor: null,
        heading: s.hero_title,
        text: s.hero_text || null,
        image: mediaId(s.hero_image),
        caption: s.hero_caption || null,
        // "/#sumbang" becomes "#sumbang" on the home page itself (resolveHref), as the old hard-coded button.
        buttons: [
          { label: 'Sumbang sekarang', style: 'gold', link_type: 'custom', url: '/#sumbang' },
          { label: 'Jadi Penaung Dakwah', style: 'line', link_type: 'custom', url: '/penaung' },
        ],
      },
      {
        blockType: 'home-about',
        anchor: 'tentang',
        figures: [
          { value: stats.students || null, caption: stats.caption_students || null },
          { value: stats.centres || null, caption: stats.caption_centres || null },
          { value: stats.uni || null, caption: stats.caption_uni || null },
          { value: stats.years || null, caption: stats.caption_years || null },
        ],
        asof: stats.asof || null,
        heading: s.about_title || null,
        text: s.about_text || null,
        chair_quote: s.chair_quote || null,
        chair_name: s.chair_name || null,
        chair_role: s.chair_role || null,
        chair_photo: mediaId(s.chair_photo),
      },
      {
        blockType: 'home-vision',
        anchor: null,
        statement: s.visi || null,
        heading: home.visi_caption || null,
        model_title: home.model_title || null,
        model_text: home.model_text || null,
        model_steps: stripIds(home.model_steps),
      },
      {
        blockType: 'home-programmes',
        anchor: 'program',
        heading: programmes.heading || null,
        lead: programmes.lead || null,
        items: (programmes.items ?? []).map((it) => ({
          title: it.title,
          intro: it.intro || null,
          bullets: stripIds(it.bullets),
          photo: mediaId(it.photo),
          anchor: it.anchor || null,
        })),
      },
      {
        blockType: 'data-centres',
        anchor: 'centre',
        heading: home.centres_title || null,
        lead: home.centres_lead || null,
        asof: stats.asof || null,
        note: home.centres_note || null,
      },
      {
        blockType: 'data-spending',
        anchor: 'ketelusan',
        heading: t.spending_title || 'Perbelanjaan tahunan',
        lead: t.spending_lead || null,
        more_text: home.spending_more_text || null,
        more_label: home.spending_more_button || 'Pecahan dana dan laporan',
        more_url: '/ketelusan',
        trust_title: t.trust_title || null,
        trust_items: stripIds(t.trust_items),
      },
      { blockType: 'latestNews', anchor: 'berita', heading: home.news_title || 'Dari lapangan', count: 3 },
      { blockType: 'data-campaigns-home', anchor: 'kempen', heading: 'Kempen semasa' },
      {
        blockType: 'home-donate',
        anchor: 'sumbang',
        heading: donation.heading || null,
        lead: donation.lead || null,
        ways: stripIds(donation.ways),
        fine_print: donation.fine_print || null,
        account_note: donation.account_note || null,
        partner_title: donation.partner_title || null,
        partner_text: donation.partner_text || null,
      },
    ],
  }
}
