import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, text, textarea, titleTextList } from './shared'

export const Transparency: GlobalConfig = {
  slug: 'transparency',
  label: 'Pecahan dana & semakan',
  access: globalAccess,
  // Content moved into the "ketelusan" system page (page-head, ketelusan-areas, data-reports) and the home page's
  // data-spending block (pages collection, BUILD-NOTES §14). Hidden from the admin and no longer read by the site (only by
  // the /ketelusan and home fallbacks until the migration ran, and by src/seed/blocks/ketelusan.ts + home.ts, which reads
  // spending_title / spending_lead / trust_*). The table is kept as a rollback source: do not drop it or its fields.
  admin: {
    ...globalAdmin(GROUP.legacy, 'Lama: kandungan ini kini disunting di Halaman › Ketelusan dan Halaman › Laman Utama.', '/ketelusan'),
    hidden: true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Carta perbelanjaan',
          description: 'Tajuk dan teks di atas carta perbelanjaan (laman utama dan halaman Ketelusan).',
          fields: [
            text('spending_title', 'Tajuk carta (laman utama)'),
            textarea('spending_lead', 'Teks carta', { admin: { description: 'Dipapar di laman utama dan di atas halaman Ketelusan.' } }),
            text('page_title', 'Tajuk besar halaman Ketelusan'),
          ],
        },
        {
          label: 'Pecahan dana',
          description: 'Bahagian "Ke mana dana disalurkan" di halaman Ketelusan.',
          fields: [
            text('areas_title', 'Tajuk'),
            textarea('areas_lead', 'Teks'),
            {
              name: 'areas',
              label: 'Bidang agihan dana',
              type: 'array',
              labels: { singular: 'Bidang', plural: 'Bidang agihan dana' },
              admin: { components: { RowLabel: '/admin/components/RowLabel#NameRowLabel' } },
              fields: [
                {
                  type: 'row',
                  fields: [
                    text('name', 'Bidang', { required: true, admin: { width: '70%' } }),
                    {
                      name: 'percent',
                      type: 'number',
                      label: 'Peratus (pilihan)',
                      min: 0,
                      max: 100,
                      admin: { width: '30%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Laporan',
          description: 'Tajuk di atas senarai laporan PDF di halaman Ketelusan. Fail PDF dimuat naik di Senarai data › Laporan.',
          fields: [
            text('reports_title', 'Tajuk'),
            textarea('reports_lead', 'Teks'),
            text('reports_caption', 'Kapsyen', { admin: { description: 'Cth. "Dikemas kini setiap 3 bulan."' } }),
          ],
        },
        {
          label: 'Semakan (laman utama)',
          description: 'Kotak "Anda boleh semak sendiri" di bawah carta laman utama.',
          fields: [text('trust_title', 'Tajuk'), titleTextList('trust_items', 'Item semakan', 'Item')],
        },
      ],
    },
  ],
}
