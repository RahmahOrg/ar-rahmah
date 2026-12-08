import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { anyone, hideFromPenulis, isEditorOrAbove } from '../access'

export const Spending: CollectionConfig = {
  slug: 'spending',
  labels: { singular: 'Perbelanjaan setahun', plural: 'Perbelanjaan tahunan' },
  defaultSort: 'year',
  admin: {
    group: GROUP.data,
    useAsTitle: 'label',
    defaultColumns: ['year', 'amount', 'type'],
    hidden: hideFromPenulis,
    description: 'Satu baris untuk setiap tahun. Menjadi carta perbelanjaan di laman utama dan halaman Ketelusan.',
    preview: () => '/ketelusan',
  },
  access: { read: anyone, create: isEditorOrAbove, update: isEditorOrAbove, delete: isEditorOrAbove },
  fields: [
    { name: 'year', type: 'number', label: 'Tahun', required: true, unique: true, min: 2000, max: 2100 },
    { name: 'amount', type: 'number', label: 'Jumlah (RM)', required: true, min: 0, admin: { description: 'Nombor sahaja, cth. 461722.45' } },
    {
      name: 'type',
      type: 'select',
      label: 'Jenis',
      required: true,
      defaultValue: 'actual',
      options: [
        { label: 'Perbelanjaan sebenar', value: 'actual' },
        { label: 'Unjuran', value: 'projection' },
      ],
      admin: { description: 'Unjuran dipapar sebagai bar berjalur dengan tanda *.' },
    },
    {
      name: 'label',
      type: 'text',
      admin: { hidden: true },
      hooks: { beforeChange: [({ siblingData }) => (siblingData?.year ? String(siblingData.year) : undefined)] },
    },
  ],
}
