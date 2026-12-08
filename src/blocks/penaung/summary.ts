import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * "Kerjasama Smart Partnership" (left: h2 + paragraphs) beside "Ramai yang mahu membantu, tetapi" (right: h3, list, closer).
 * section.section > .container.split. Rendered by src/components/blocks/penaung/Summary.tsx.
 */
export const PenaungSummaryBlock: Block = defineBlock({
  slug: 'penaung-summary',
  interfaceName: 'PenaungSummaryBlock',
  labels: { singular: 'Kerjasama & cabaran', plural: 'Kerjasama & cabaran' },
  admin: { group: BLOCK_GROUP.penaung },
  fields: [
    about('Dua lajur: di kiri tajuk dan perenggan tentang kerjasama, di kanan kotak senarai cabaran dengan ayat penutup.'),
    heading('Tajuk (kiri)'),
    {
      name: 'paragraphs',
      type: 'array',
      label: 'Perenggan (kiri)',
      labels: { singular: 'Perenggan', plural: 'Perenggan' },
      admin: { components: { RowLabel: '/admin/components/RowLabel#TextRowLabel' } },
      fields: [{ name: 'text', type: 'textarea', label: 'Teks', required: true }],
    },
    {
      type: 'collapsible',
      label: 'Kotak kanan (senarai cabaran)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'problems_title', type: 'text', label: 'Tajuk kotak' },
        {
          name: 'problems',
          type: 'array',
          label: 'Senarai',
          labels: { singular: 'Baris', plural: 'Senarai' },
          admin: { components: { RowLabel: '/admin/components/RowLabel#TextRowLabel' } },
          fields: [{ name: 'text', type: 'text', label: 'Teks', required: true }],
        },
        { name: 'closer', type: 'textarea', label: 'Ayat penutup' },
      ],
    },
  ],
})
