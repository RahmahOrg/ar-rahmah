import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Home #tentang: the 4 big figures (count up) + "Sehingga …" note, then "Tentang kami" (text + the organisation facts
 * from Tetapan) next to the Chairman's photo and quote. Rendered by src/components/blocks/home/About.tsx.
 * Content came from the stats global and the site-settings about_* / chair_* fields.
 */
export const HomeAboutBlock: Block = defineBlock(
  {
    slug: 'home-about',
    interfaceName: 'HomeAboutBlock',
    labels: { singular: 'Tentang kami (dengan nombor)', plural: 'Tentang kami (dengan nombor)' },
    admin: { group: BLOCK_GROUP.home },
    fields: [
      about(
        'Empat nombor besar, kemudian "Tentang kami" dan petikan Pengerusi. Tarikh ditubuhkan, No. ROS, status dan pejabat diambil dari Tetapan › Maklumat pertubuhan & hubungan.',
      ),
      {
        type: 'collapsible',
        label: 'Statistik (nombor besar)',
        admin: { initCollapsed: true },
        fields: [
          {
            name: 'figures',
            type: 'array',
            label: 'Nombor',
            labels: { singular: 'Nombor', plural: 'Nombor' },
            maxRows: 4,
            admin: {
              description: 'Sehingga 4 nombor yang dikira naik apabila dilihat. Nombor boleh ada "+", cth. "30+".',
              components: { RowLabel: '/admin/components/RowLabel#LabelValueRowLabel' },
            },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'value', type: 'text', label: 'Nombor', admin: { width: '30%', placeholder: '160' } },
                  { name: 'caption', type: 'text', label: 'Kapsyen', admin: { width: '70%', placeholder: 'Pelajar aktif' } },
                ],
              },
            ],
          },
          { name: 'asof', type: 'text', label: 'Sehingga', admin: { description: 'Bila nombor ini dikira, cth. "Mei 2026".' } },
        ],
      },
      {
        type: 'collapsible',
        label: 'Tentang kami',
        admin: { initCollapsed: true },
        fields: [
          heading('Tajuk'),
          {
            name: 'text',
            type: 'textarea',
            label: 'Teks',
            admin: { description: 'Pisahkan perenggan dengan satu baris kosong.' },
          },
        ],
      },
      {
        type: 'collapsible',
        label: 'Pengerusi',
        admin: { initCollapsed: true },
        fields: [
          { name: 'chair_quote', type: 'textarea', label: 'Petikan', admin: { description: 'Tanpa tanda petik; ia ditambah sendiri.' } },
          {
            type: 'row',
            fields: [
              { name: 'chair_name', type: 'text', label: 'Nama', admin: { width: '50%' } },
              { name: 'chair_role', type: 'text', label: 'Jawatan', admin: { width: '50%' } },
            ],
          },
          {
            name: 'chair_photo',
            type: 'upload',
            relationTo: 'media',
            label: 'Foto',
            admin: { description: 'Foto potret. Jika kosong, foto asal laman dipapar.' },
          },
        ],
      },
    ],
  },
  { anchor: 'tentang' },
)
