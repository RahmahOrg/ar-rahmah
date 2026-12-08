import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Home #program: heading + lead, then the programmes (teras) as tabs (motion.js builds the tab list from
 * [data-tabs] / [data-tab-panel] / [data-tab-title]). Each panel has id "teras-<anchor>".
 * Rendered by src/components/blocks/home/Programmes.tsx. Content came from the programmes global.
 */
export const HomeProgrammesBlock: Block = defineBlock(
  {
    slug: 'home-programmes',
    interfaceName: 'HomeProgrammesBlock',
    labels: { singular: 'Program (tiga teras)', plural: 'Program (tiga teras)' },
    admin: { group: BLOCK_GROUP.home },
    fields: [
      about('Tajuk, teks pengenalan, dan setiap teras (Pendidikan, Dakwah, Kebajikan) sebagai tab dengan foto dan senarai.'),
      heading('Tajuk'),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan' },
      {
        name: 'items',
        type: 'array',
        label: 'Teras',
        labels: { singular: 'Teras', plural: 'Teras' },
        admin: { initCollapsed: true, components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' } },
        fields: [
          { name: 'title', type: 'text', label: 'Tajuk', required: true },
          { name: 'intro', type: 'textarea', label: 'Pengenalan' },
          {
            name: 'bullets',
            type: 'array',
            label: 'Senarai',
            labels: { singular: 'Baris', plural: 'Senarai' },
            admin: { components: { RowLabel: '/admin/components/RowLabel#TextRowLabel' } },
            fields: [{ name: 'text', type: 'text', label: 'Teks', required: true }],
          },
          { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto' },
          {
            name: 'anchor',
            type: 'text',
            label: 'ID pautan (teknikal)',
            admin: { description: 'Jangan ubah kecuali perlu. Cth. "pendidikan" menjadi #teras-pendidikan.' },
          },
        ],
      },
    ],
  },
  { anchor: 'program' },
)
