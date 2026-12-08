import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { anyone, hideFromPenulis, isEditorOrAbove } from '../access'

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Fail PDF', plural: 'Fail PDF' },
  admin: {
    group: GROUP.settings,
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'filesize', 'updatedAt'],
    hidden: hideFromPenulis,
    description: 'Semua fail PDF yang dimuat naik. Biasanya anda tidak perlu ke sini: muat naik PDF terus dari Senarai data › Laporan.',
  },
  access: {
    read: anyone,
    create: isEditorOrAbove,
    update: isEditorOrAbove,
    delete: isEditorOrAbove,
  },
  fields: [],
  upload: {
    staticDir: 'documents',
    mimeTypes: ['application/pdf'],
  },
}
