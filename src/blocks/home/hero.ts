import type { Block } from 'payload'
import { about, BLOCK_GROUP, buttons, defineBlock, heading } from '../shared'

/**
 * Home hero (top of /): h1, short text, 2 buttons and the wide photo with its caption.
 * section.hero > .container > .hero-text + figure.hero-photo. Rendered by src/components/blocks/home/Hero.tsx.
 * Content came from Tetapan (site-settings hero_title / hero_text / hero_image / hero_caption).
 */
export const HomeHeroBlock: Block = defineBlock(
  {
    slug: 'home-hero',
    interfaceName: 'HomeHeroBlock',
    labels: { singular: 'Hero laman utama', plural: 'Hero laman utama' },
    admin: { group: BLOCK_GROUP.home },
    fields: [
      about('Bahagian paling atas laman utama: tajuk besar, teks pendek, 2 butang dan gambar lebar dengan kapsyen.'),
      heading('Tajuk besar', { required: true }),
      { name: 'text', type: 'textarea', label: 'Teks pendek' },
      {
        name: 'image',
        type: 'upload',
        relationTo: 'media',
        label: 'Gambar',
        admin: { description: 'Gambar mendatar yang lebar. Jika kosong, gambar asal laman dipapar.' },
      },
      { name: 'caption', type: 'text', label: 'Kapsyen gambar (pilihan)' },
      {
        name: 'slides',
        type: 'array',
        label: 'Gambar tambahan (slider)',
        labels: { singular: 'Gambar', plural: 'Gambar' },
        maxRows: 5,
        admin: {
          initCollapsed: true,
          description:
            'Pilihan. Jika diisi, gambar di atas dan gambar di sini bertukar sendiri setiap 6 saat (slider). Biarkan kosong untuk satu gambar sahaja.',
        },
        fields: [
          { name: 'image', type: 'upload', relationTo: 'media', label: 'Gambar', required: true },
          { name: 'caption', type: 'text', label: 'Kapsyen (pilihan)' },
        ],
      },
      buttons(2, 'Butang'),
    ],
  },
  { pageTop: true },
)
