import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { anyone, hideFromPenulis, isEditorOrAbove } from '../access'

export const Committee: CollectionConfig = {
  slug: 'committee',
  labels: { singular: 'Ahli AJK / Penasihat', plural: 'Ahli AJK & Penasihat' },
  orderable: true,
  admin: {
    group: GROUP.data,
    useAsTitle: 'name',
    defaultColumns: ['name', 'position', 'group'],
    hidden: hideFromPenulis,
    description:
      'Nama, jawatan dan foto di halaman AJK & Penasihat. Tarik ikon ⋮⋮ di kiri untuk menyusun. AJK pertama dipapar besar sebagai Pengerusi.',
    preview: () => '/ajk',
  },
  access: { read: anyone, create: isEditorOrAbove, update: isEditorOrAbove, delete: isEditorOrAbove },
  fields: [
    { name: 'name', type: 'text', label: 'Nama', required: true },
    { name: 'position', type: 'text', label: 'Jawatan', required: true },
    {
      name: 'group',
      type: 'select',
      label: 'Kumpulan',
      required: true,
      defaultValue: 'ajk',
      options: [
        { label: 'AJK Tertinggi', value: 'ajk' },
        { label: 'Penasihat', value: 'penasihat' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'job', type: 'text', label: 'Pekerjaan' },
        { name: 'phone', type: 'text', label: 'No. HP', admin: { description: 'Dipapar di halaman AJK.' } },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto' },
    {
      name: 'photo_tight',
      type: 'checkbox',
      label: 'Zum masuk foto',
      defaultValue: false,
      admin: { description: 'Besarkan foto sedikit (dipotong lebih rapat). Sesuai untuk foto yang banyak ruang kosong di sekeliling.' },
    },
    // Old numeric order (seed data). The admin now orders by drag and drop (orderable → _order).
    { name: 'order', type: 'number', label: 'Susunan (lama)', defaultValue: 0, admin: { hidden: true } },
  ],
}
