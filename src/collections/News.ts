import { APIError, type CollectionConfig } from 'payload'
import { isEditorOrAbove, isLoggedIn, roleOf } from '../access'
import { slugField } from '../fields/slug'
import { previewURL, publicPath } from '../lib/preview'
import { newDraftHook, placeholderTitleValidate } from '../lib/new-draft'
import { GROUP } from '../admin/groups'

export const NEWS_CATEGORIES = ['Pendidikan', 'Dakwah', 'Kebajikan', 'Malaysia', 'Pengumuman'] as const

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Berita', plural: 'Berita' },
  admin: {
    group: GROUP.news,
    useAsTitle: 'title',
    defaultColumns: ['title', 'date', '_status'],
    listSearchableFields: ['title', 'summary'],
    description: 'Berita di halaman Berita dan tiga terbaru di laman utama. Penulis menyimpan draf; Editor menerbitkannya.',
    // "Lihat di laman": opens /berita/<slug> in draft preview, so unpublished drafts can be checked too.
    preview: (doc) => {
      const p = publicPath({ collection: 'news', data: doc })
      return p ? previewURL(p) : null
    },
  },
  defaultSort: '-date',
  versions: {
    // Autosave keeps Live Preview ("Pratonton langsung") in step while typing. Autosaves are drafts, so Penulis can use it.
    drafts: { autosave: { interval: 800 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  access: {
    // Public visitors only ever see published news.
    read: ({ req: { user } }) => (user ? true : { _status: { equals: 'published' } }),
    readVersions: isLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isEditorOrAbove,
  },
  hooks: {
    // "Tambah baharu": placeholder title (so Live Preview works at once) + clean-up of untouched drafts.
    beforeOperation: [newDraftHook('news')],
    beforeChange: [
      ({ data, req }) => {
        if (roleOf(req.user) === 'penulis' && data?._status === 'published') {
          throw new APIError(
            'Penulis tidak boleh menerbitkan berita. Simpan sebagai draf; Editor atau Super Admin akan menerbitkannya.',
            403,
            null,
            true,
          )
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Tajuk', required: true, validate: placeholderTitleValidate('news') },
    slugField({ collection: 'news' }),
    {
      name: 'category',
      type: 'select',
      label: 'Kategori',
      required: true,
      defaultValue: 'Pengumuman',
      options: NEWS_CATEGORIES.map((c) => ({ label: c, value: c })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'date',
      type: 'date',
      label: 'Tarikh',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
    },
    { name: 'author', type: 'text', label: 'Nama penulis', admin: { position: 'sidebar', description: 'Dipapar di bawah tajuk berita.' } },
    {
      name: 'legacy_id',
      type: 'text',
      label: 'ID lama (laman statik)',
      index: true,
      admin: {
        hidden: true,
        description: 'Hanya untuk berita dari laman lama, cth. "n1", supaya pautan lama berita.html?id=n1 terus berfungsi.',
      },
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Gambar utama', admin: { description: 'Gambar di kad berita dan di atas artikel. Muat naik baharu atau pilih yang sedia ada.' } },
    { name: 'summary', type: 'textarea', label: 'Ringkasan', admin: { description: 'Satu atau dua ayat untuk kad berita di laman utama dan halaman Berita.' } },
    { name: 'body', type: 'richText', label: 'Isi berita' },
  ],
}
