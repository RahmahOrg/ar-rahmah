import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, text, textarea } from './shared'

export const Donation: GlobalConfig = {
  slug: 'donation',
  label: 'Cara Sumbang',
  access: globalAccess,
  // Content moved into the "home" system page (pages collection, BUILD-NOTES §14). Hidden from the admin and no longer
  // read by the site (only by the / fallback until the migration ran, and by src/seed/blocks/home.ts).
  // The table is kept as a rollback source: do not drop it.
  admin: {
    ...globalAdmin(GROUP.legacy, 'Lama: kandungan ini kini disunting di Halaman › Laman Utama › blok "Cara menyumbang".', '/#sumbang'),
    hidden: true,
  },
  fields: [
    text('heading', 'Tajuk'),
    textarea('lead', 'Teks pengenalan'),
    {
      name: 'ways',
      label: 'Cara menyumbang',
      type: 'array',
      labels: { singular: 'Cara', plural: 'Cara menyumbang' },
      admin: { components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' } },
      fields: [
        text('title', 'Tajuk', { required: true }),
        textarea('text', 'Teks'),
        text('tax_note', 'Nota cukai (condong)', {
          admin: { description: 'Dipaparkan selepas teks, cth. "pelepasan cukai 100%".' },
        }),
      ],
    },
    textarea('fine_print', 'Nota kecil'),
    textarea('account_note', 'Nota bawah akaun bank'),
    text('partner_title', 'Tajuk kotak syarikat'),
    textarea('partner_text', 'Teks kotak syarikat'),
  ],
}
