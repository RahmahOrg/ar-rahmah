import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { hideFromPenulis, isEditorOrAbove } from '../access'

export const ENQUIRY_STATUSES = ['Baharu', 'Dihubungi', 'Selesai'] as const

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Pertanyaan Penaung', plural: 'Pertanyaan Penaung' },
  defaultSort: '-createdAt',
  admin: {
    group: GROUP.enquiries,
    useAsTitle: 'name',
    defaultColumns: ['name', 'tier', 'status', 'createdAt'],
    description:
      'Borang minat yang dihantar dari halaman Penaung Dakwah. Hubungi mereka, kemudian tukar status kepada "Dihubungi" atau "Selesai".',
    hidden: hideFromPenulis,
  },
  // The public form writes through server code (local API, overrideAccess), never through the REST API.
  access: {
    read: isEditorOrAbove,
    create: isEditorOrAbove,
    update: isEditorOrAbove,
    delete: isEditorOrAbove,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama penuh', required: true },
    { name: 'org', type: 'text', label: 'Syarikat / organisasi' },
    { name: 'tel', type: 'text', label: 'No. telefon', required: true },
    { name: 'email', type: 'email', label: 'E-mel', required: true },
    { name: 'tier', type: 'text', label: 'Kategori diminati' },
    { name: 'msg', type: 'textarea', label: 'Mesej' },
    { name: 'pdpa_consent', type: 'checkbox', label: 'Setuju PDPA', defaultValue: false, admin: { readOnly: true, description: 'Ditanda oleh pengirim dalam borang.' } },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'Baharu',
      options: ENQUIRY_STATUSES.map((s) => ({ label: s, value: s })),
      admin: { position: 'sidebar' },
    },
  ],
}
