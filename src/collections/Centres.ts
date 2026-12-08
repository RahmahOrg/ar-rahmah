import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { anyone, hideFromPenulis, isEditorOrAbove } from '../access'

export const Centres: CollectionConfig = {
  slug: 'centres',
  labels: { singular: 'Islamic Centre', plural: 'Islamic Centre' },
  orderable: true,
  admin: {
    group: GROUP.data,
    useAsTitle: 'name',
    defaultColumns: ['name', 'region', 'students'],
    hidden: hideFromPenulis,
    description: 'Jadual Islamic Centre di laman utama. Tarik ikon ⋮⋮ di kiri untuk menyusun turutan.',
    preview: () => '/#centre',
  },
  access: { read: anyone, create: isEditorOrAbove, update: isEditorOrAbove, delete: isEditorOrAbove },
  fields: [
    { name: 'name', type: 'text', label: 'Nama pusat', required: true },
    { name: 'region', type: 'text', label: 'Wilayah' },
    { name: 'students', type: 'number', label: 'Bilangan pelajar', required: true, min: 0 },
    { name: 'note', type: 'text', label: 'Nota', admin: { description: 'Cth. "Sekolah rendah & asrama"' } },
  ],
}
