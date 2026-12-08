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
      buttons(2, 'Butang'),
    ],
  },
  { pageTop: true },
)
