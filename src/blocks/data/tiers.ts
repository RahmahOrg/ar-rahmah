import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Penaung tier cards (Utama, Platinum, Emas…) from the "Kategori Penaung" collection (tiers), in the admin's drag order.
 * section.band-2.section with div#tiers; the first tier is highlighted. Each card's button preselects that tier in the
 * Penaung form (#daftar on /penaung; /penaung?kat=<name>#daftar from any other page).
 * Rendered by src/components/blocks/data/Tiers.tsx.
 */
export const TiersBlock: Block = defineBlock(
  {
    slug: 'data-tiers',
    interfaceName: 'DataTiersBlock',
    labels: { singular: 'Kategori Penaung', plural: 'Kategori Penaung' },
    admin: { group: BLOCK_GROUP.data },
    fields: [
      about('Kad kategori (nama, amaun, nota) diambil dari Senarai data › Kategori Penaung. Di sini hanya tajuk, teks dan petikan di bawah kad.'),
      heading('Tajuk', { required: true, defaultValue: () => 'Kategori Penaung' }),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan' },
      {
        name: 'quote',
        type: 'textarea',
        label: 'Petikan bawah kad',
        admin: { description: 'Pilihan. Tulis lengkap dengan tanda petik dan sumber.' },
      },
    ],
  },
  { anchor: 'kategori' },
)
