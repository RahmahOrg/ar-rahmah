import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, note, text, textarea, textList } from './shared'

/** Section headings and small texts on the home page that are not covered by the other globals. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Teks laman utama',
  access: globalAccess,
  // Content moved into the "home" system page (pages collection, BUILD-NOTES §14). Hidden from the admin and no longer
  // read by the site (only by the / fallback until the migration ran, and by src/seed/blocks/home.ts and ./berita.ts for news_title).
  // The table is kept as a rollback source: do not drop it.
  admin: {
    ...globalAdmin(GROUP.legacy, 'Lama: kandungan ini kini disunting di Halaman › Laman Utama.', '/'),
    hidden: true,
  },
  fields: [
    note(
      'hero_note',
      'Tajuk besar (hero), "Tentang kami" dan petikan Pengerusi disunting di Halaman › Laman Utama.',
      '/admin/globals/site-settings',
      'Buka Maklumat pertubuhan',
    ),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Visi & model',
          description: 'Bahagian visi (jalur biru) dan "model pembangunan" di laman utama.',
          fields: [
            text('visi_caption', 'Kapsyen visi', { admin: { description: 'Label kecil di atas ayat visi.' } }),
            text('model_title', 'Tajuk model pembangunan'),
            textarea('model_text', 'Teks model pembangunan'),
            textList('model_steps', 'Langkah model pembangunan', 'Langkah'),
          ],
        },
        {
          label: 'Islamic Centre',
          description: 'Tajuk dan teks di atas jadual Islamic Centre. Senarai pusat disunting di Senarai data › Islamic Centre.',
          fields: [
            text('centres_title', 'Tajuk Islamic Centre'),
            textarea('centres_lead', 'Teks Islamic Centre'),
            textarea('centres_note', 'Nota bawah jadual pusat'),
          ],
        },
        {
          label: 'Carta & berita',
          description: 'Teks di bawah carta perbelanjaan dan tajuk bahagian berita.',
          fields: [
            textarea('spending_more_text', 'Teks bawah carta'),
            text('spending_more_button', 'Butang bawah carta', { admin: { description: 'Butang ini membuka halaman Ketelusan.' } }),
            text('news_title', 'Tajuk bahagian berita', { admin: { description: 'Juga tajuk halaman Berita.' } }),
          ],
        },
        {
          label: 'Petikan bawah',
          description: 'Petikan di kaki laman utama (atas footer).',
          fields: [
            textarea('foot_quote', 'Petikan', { admin: { description: 'Tanpa tanda petik; ia ditambah sendiri.' } }),
            text('foot_quote_cite', 'Sumber petikan', { admin: { description: 'Cth. "HR al-Bukhari".' } }),
          ],
        },
      ],
    },
  ],
}
