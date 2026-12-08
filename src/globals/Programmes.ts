import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, text, textarea, textList } from './shared'

export const Programmes: GlobalConfig = {
  slug: 'programmes',
  label: 'Program (3 teras)',
  access: globalAccess,
  // Content moved into the "home" system page (pages collection, BUILD-NOTES §14). Hidden from the admin and no longer
  // read by the site (only by the / fallback until the migration ran, and by src/seed/blocks/home.ts).
  // The table is kept as a rollback source: do not drop it.
  admin: {
    ...globalAdmin(GROUP.legacy, 'Lama: kandungan ini kini disunting di Halaman › Laman Utama › blok "Program (tiga teras)".', '/#program'),
    hidden: true,
  },
  fields: [
    text('heading', 'Tajuk'),
    textarea('lead', 'Teks pengenalan'),
    {
      name: 'items',
      label: 'Teras',
      type: 'array',
      labels: { singular: 'Teras', plural: 'Teras' },
      admin: { initCollapsed: true, components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' } },
      fields: [
        text('title', 'Tajuk', { required: true }),
        textarea('intro', 'Pengenalan'),
        textList('bullets', 'Senarai', 'Baris'),
        { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto' },
        text('anchor', 'ID pautan (teknikal)', {
          admin: { description: 'Jangan ubah kecuali perlu. Cth. "pendidikan" menjadi #teras-pendidikan.' },
        }),
      ],
    },
  ],
}
