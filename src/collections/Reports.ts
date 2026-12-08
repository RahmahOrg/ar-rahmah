import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { hideFromPenulis, isEditorOrAbove } from '../access'

function humanSize(bytes: number): string {
  if (!bytes) return ''
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB'
  return Math.max(1, Math.round(bytes / 1024)) + ' KB'
}

export const Reports: CollectionConfig = {
  slug: 'reports',
  labels: { singular: 'Laporan', plural: 'Laporan' },
  orderable: true,
  admin: {
    group: GROUP.data,
    useAsTitle: 'title',
    defaultColumns: ['title', 'file', 'public'],
    hidden: hideFromPenulis,
    description:
      'Senarai laporan PDF di halaman Ketelusan. Muat naik PDF terus di sini (butang "Muat naik" pada medan Fail PDF). Tarik ikon ⋮⋮ untuk menyusun.',
    preview: () => '/ketelusan#laporan',
  },
  access: {
    read: ({ req: { user } }) => (user ? true : { public: { equals: true } }),
    create: isEditorOrAbove,
    update: isEditorOrAbove,
    delete: isEditorOrAbove,
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // Fill "size" from the uploaded PDF when left empty.
        if (data && !data.size && data.file) {
          const id = typeof data.file === 'object' ? data.file.id : data.file
          try {
            const doc = await req.payload.findByID({ collection: 'documents', id, depth: 0, req })
            if (doc?.filesize) data.size = humanSize(doc.filesize)
          } catch {
            /* ignore */
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Tajuk',
      required: true,
      admin: { description: 'Guna " · " untuk baris kecil, cth. "Laporan aktiviti & kewangan · Suku 3, 2026".' },
    },
    { name: 'file', type: 'upload', relationTo: 'documents', label: 'Fail PDF' },
    {
      name: 'size',
      type: 'text',
      label: 'Saiz fail',
      admin: { position: 'sidebar', description: 'Diisi automatik daripada fail jika kosong, cth. "2.1 MB".' },
    },
    {
      name: 'public',
      type: 'checkbox',
      label: 'Papar kepada umum',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Buang tanda untuk sembunyikan laporan ini daripada laman.' },
    },
  ],
}
