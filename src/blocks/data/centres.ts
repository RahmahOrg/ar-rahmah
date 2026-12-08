import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Islamic Centre table (home #centre): heading + lead on the left, the table of centres (name, note, region, students)
 * with the total of active students, and a small note. Rows come from the "Islamic Centre" collection (admin drag order);
 * the total is the sum of their students (BUILD-NOTES §14.6). Rendered by src/components/blocks/data/Centres.tsx.
 */
export const CentresBlock: Block = defineBlock(
  {
    slug: 'data-centres',
    interfaceName: 'DataCentresBlock',
    labels: { singular: 'Jadual Islamic Centre', plural: 'Jadual Islamic Centre' },
    admin: { group: BLOCK_GROUP.data },
    fields: [
      about(
        'Jadual pusat dan bilangan pelajar. Nama pusat dan bilangan pelajar disunting di Senarai data › Islamic Centre; jumlah dikira sendiri.',
      ),
      // Function defaults fill a NEW block (no DB column default, so no schema change).
      heading('Tajuk', { defaultValue: () => 'Islamic Centre kami' }),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan' },
      {
        type: 'row',
        fields: [
          {
            name: 'asof',
            type: 'text',
            label: 'Jumlah pelajar sehingga',
            admin: { width: '50%', description: 'Dipapar di baris jumlah, cth. "Mei 2026".' },
          },
        ],
      },
      { name: 'note', type: 'textarea', label: 'Nota bawah jadual (pilihan)' },
    ],
  },
  { anchor: 'centre' },
)
