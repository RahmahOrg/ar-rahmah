import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Annual spending chart from "Perbelanjaan tahunan" (spending collection), as on home #ketelusan and /ketelusan.
 * section.section > .container > [.head (only when a heading is set)] > SpendingChart > [.chart-foot] > [.trust].
 * Rendered by src/components/blocks/data/Spending.tsx. Pre-built by the framework agent as a shared contract
 * (home + ketelusan use it); owner: the home agent. Do not rename fields.
 */
export const SpendingBlock: Block = defineBlock({
  slug: 'data-spending',
  interfaceName: 'DataSpendingBlock',
  labels: { singular: 'Carta perbelanjaan tahunan', plural: 'Carta perbelanjaan tahunan' },
  admin: { group: BLOCK_GROUP.data },
  fields: [
    about('Carta bar perbelanjaan setiap tahun. Angka disunting di Senarai data › Perbelanjaan tahunan.'),
    heading('Tajuk (pilihan)', { defaultValue: () => 'Perbelanjaan tahunan', admin: { description: 'Kosongkan untuk papar carta sahaja.' } }),
    { name: 'lead', type: 'textarea', label: 'Teks pengenalan (pilihan)' },
    {
      type: 'collapsible',
      label: 'Bawah carta (pilihan)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'more_text', type: 'textarea', label: 'Teks kecil bawah carta' },
        {
          type: 'row',
          fields: [
            { name: 'more_label', type: 'text', label: 'Teks butang', admin: { width: '50%', description: 'Kosongkan untuk tiada butang.' } },
            { name: 'more_url', type: 'text', label: 'Pautan butang', defaultValue: '/ketelusan', admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Kotak "Anda boleh semak sendiri" (pilihan)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'trust_title', type: 'text', label: 'Tajuk kotak' },
        {
          name: 'trust_items',
          type: 'array',
          label: 'Item semakan',
          labels: { singular: 'Item', plural: 'Item semakan' },
          admin: { components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' } },
          fields: [
            { name: 'title', type: 'text', label: 'Tajuk', required: true },
            { name: 'text', type: 'textarea', label: 'Teks' },
          ],
        },
      ],
    },
  ],
})
