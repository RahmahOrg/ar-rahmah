import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, text } from './shared'

export const Stats: GlobalConfig = {
  slug: 'stats',
  label: 'Statistik',
  access: globalAccess,
  // Content moved into the "home" system page (pages collection, BUILD-NOTES §14). Hidden from the admin and no longer
  // read by the site (only by the / fallback until the migration ran, and by src/seed/blocks/home.ts).
  // The table is kept as a rollback source: do not drop it.
  admin: {
    ...globalAdmin(GROUP.legacy, 'Lama: nombor ini kini disunting di Halaman › Laman Utama › blok "Tentang kami (dengan nombor)".', '/'),
    hidden: true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        text('students', 'Pelajar aktif', { admin: { description: 'Cth. "160"' } }),
        text('centres', 'Islamic Centre', { admin: { description: 'Cth. "4"' } }),
        text('uni', 'Menengah & universiti', { admin: { description: 'Cth. "75"' } }),
        text('years', 'Tahun usaha', { admin: { description: 'Boleh guna "30+"' } }),
      ],
    },
    text('asof', 'Sehingga', { admin: { description: 'Bila nombor ini dikira, cth. "Mei 2026".' } }),
    {
      type: 'collapsible',
      label: 'Kapsyen bawah setiap nombor',
      admin: { initCollapsed: true },
      fields: [
        text('caption_students', 'Kapsyen pelajar aktif'),
        text('caption_centres', 'Kapsyen Islamic Centre'),
        text('caption_uni', 'Kapsyen menengah & universiti'),
        text('caption_years', 'Kapsyen tahun usaha'),
      ],
    },
  ],
}
