import type { Block } from 'payload'
import { about, BLOCK_GROUP, buttons, defineBlock, heading } from '../shared'

/**
 * Poster at the top of /penaung: full-width photo with a panel (h1, text, buttons).
 * section.poster[data-parallax]. Rendered by src/components/blocks/penaung/Poster.tsx.
 */
export const PenaungPosterBlock: Block = defineBlock(
  {
    slug: 'penaung-poster',
    interfaceName: 'PenaungPosterBlock',
    labels: { singular: 'Poster atas (Penaung)', plural: 'Poster atas (Penaung)' },
    admin: { group: BLOCK_GROUP.penaung },
    fields: [
      about('Bahagian paling atas halaman Penaung: foto besar dengan tajuk, teks pendek dan butang di atasnya.'),
      heading('Tajuk besar', { required: true }),
      { name: 'lead', type: 'textarea', label: 'Teks pendek' },
      {
        name: 'image',
        type: 'upload',
        relationTo: 'media',
        label: 'Foto',
        admin: { description: 'Foto mendatar yang besar. Jika kosong, foto asal pendakwah di kampung dipapar.' },
      },
      buttons(2, 'Butang'),
    ],
  },
  { pageTop: true },
)
