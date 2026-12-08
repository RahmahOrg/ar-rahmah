import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/** "Bukan pulangan kebendaan…": heading on the left, numbered benefits list on the right. Rendered by components/blocks/penaung/Benefits.tsx. */
export const PenaungBenefitsBlock: Block = defineBlock({
  slug: 'penaung-benefits',
  interfaceName: 'PenaungBenefitsBlock',
  labels: { singular: 'Manfaat penaung', plural: 'Manfaat penaung' },
  admin: { group: BLOCK_GROUP.penaung },
  fields: [
    about('Tajuk di kiri dan senarai manfaat bernombor di kanan (tajuk tebal + penerangan).'),
    heading('Tajuk', { required: true }),
    {
      name: 'benefits',
      type: 'array',
      label: 'Manfaat',
      labels: { singular: 'Manfaat', plural: 'Manfaat' },
      admin: { components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' } },
      fields: [
        { name: 'title', type: 'text', label: 'Tajuk', required: true },
        { name: 'text', type: 'textarea', label: 'Penerangan' },
      ],
    },
  ],
})
