import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { anyone, isEditorOrAbove, isLoggedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Gambar', plural: 'Gambar' },
  admin: {
    group: GROUP.settings,
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    description: 'Semua gambar laman (berita, hero, foto AJK). Gambar juga boleh dimuat naik terus dari borang berita.',
  },
  access: {
    read: anyone,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isEditorOrAbove,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Teks alternatif (alt)',
      required: true,
      admin: { description: 'Terangkan gambar untuk pembaca skrin, cth. "Pelajar beratur untuk makan di asrama".' },
    },
  ],
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumb', width: 400 },
      { name: 'card', width: 800 },
      { name: 'large', width: 1600 },
    ],
    adminThumbnail: 'thumb',
    focalPoint: true,
  },
}
