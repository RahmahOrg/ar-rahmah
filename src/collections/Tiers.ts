import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { anyone, hideFromPenulis, isEditorOrAbove } from '../access'

export const Tiers: CollectionConfig = {
  slug: 'tiers',
  labels: { singular: 'Kategori Penaung', plural: 'Kategori Penaung' },
  orderable: true,
  admin: {
    group: GROUP.data,
    useAsTitle: 'name',
    defaultColumns: ['name', 'amount', 'note'],
    hidden: hideFromPenulis,
    description:
      'Kad kategori (Utama, Platinum, Emas) di halaman Penaung Dakwah dan pilihan dalam borang. Tarik ikon ⋮⋮ untuk menyusun; yang pertama ditonjolkan.',
    preview: () => '/penaung',
  },
  access: { read: anyone, create: isEditorOrAbove, update: isEditorOrAbove, delete: isEditorOrAbove },
  fields: [
    { name: 'name', type: 'text', label: 'Nama kategori', required: true },
    { name: 'amount', type: 'number', label: 'Amaun (RM)', required: true, min: 0 },
    { name: 'note', type: 'text', label: 'Nota', defaultValue: 'setahun dan ke atas', admin: { description: 'Teks kecil di bawah amaun.' } },
    // Old numeric order (seed data). The admin now orders by drag and drop (orderable → _order).
    { name: 'order', type: 'number', label: 'Susunan (lama)', defaultValue: 0, admin: { hidden: true } },
  ],
}
