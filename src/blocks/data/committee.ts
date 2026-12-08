import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * AJK or penasihat list from the "Ahli AJK & Penasihat" collection (committee), in the admin's drag order.
 * - AJK: section.section, h2, the first AJK as .lead-person (Pengerusi), the rest in .ajk-grid.
 * - Penasihat: section.band-2.section.split with .advisors; not rendered when there are no advisors.
 * Rendered by src/components/blocks/data/Committee.tsx.
 */
export const CommitteeBlock: Block = defineBlock(
  {
    slug: 'data-committee',
    interfaceName: 'DataCommitteeBlock',
    labels: { singular: 'Senarai AJK / penasihat', plural: 'Senarai AJK / penasihat' },
    admin: { group: BLOCK_GROUP.data },
    fields: [
      about('Nama, jawatan dan foto ahli diambil dari Senarai data › Ahli AJK & Penasihat. Di sini hanya tajuk dan kumpulan yang dipapar.'),
      heading('Tajuk', { required: true, defaultValue: () => 'Ahli Jawatankuasa' }),
      {
        name: 'group',
        type: 'radio',
        label: 'Kumpulan',
        required: true,
        defaultValue: 'ajk',
        options: [
          { label: 'AJK (yang pertama dipapar besar sebagai Pengerusi)', value: 'ajk' },
          { label: 'Penasihat', value: 'penasihat' },
        ],
        admin: { layout: 'horizontal' },
      },
    ],
  },
  // No default anchor: the block can be used twice on a page (AJK + penasihat). The migration sets "ajk" / "penasihat".
)
