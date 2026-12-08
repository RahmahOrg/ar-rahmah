import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * "Ke mana dana disalurkan" (/ketelusan #agihan): section.band-2.section > .head (h2 + lead) > ol.agihan of fund areas,
 * each "<name> (<percent>%)" or just the name. Text was in the old "transparency" global (areas_title/areas_lead/areas).
 * Rendered by src/components/blocks/ketelusan/Areas.tsx.
 */
export const KetelusanAreasBlock: Block = defineBlock(
  {
    slug: 'ketelusan-areas',
    interfaceName: 'KetelusanAreasBlock',
    labels: { singular: 'Ke mana dana disalurkan', plural: 'Ke mana dana disalurkan' },
    admin: { group: BLOCK_GROUP.ketelusan },
    fields: [
      about('Senarai bernombor bidang yang dibiayai oleh dana sumbangan. Peratus boleh dikosongkan.'),
      heading('Tajuk', { required: true }),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan (pilihan)' },
      {
        name: 'areas',
        type: 'array',
        label: 'Bidang agihan dana',
        labels: { singular: 'Bidang', plural: 'Bidang agihan dana' },
        admin: { components: { RowLabel: '/admin/components/RowLabel#NameRowLabel' } },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'name', type: 'text', label: 'Bidang', required: true, admin: { width: '70%' } },
              { name: 'percent', type: 'number', label: 'Peratus (pilihan)', min: 0, max: 100, admin: { width: '30%' } },
            ],
          },
        ],
      },
    ],
  },
  { anchor: 'agihan' },
)
