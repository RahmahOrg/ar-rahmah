import {
  APIError,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type CollectionBeforeOperationHook,
  type CollectionConfig,
  type Field,
  type FieldAccess,
  type Where,
} from 'payload'
import { GROUP } from '../admin/groups'
import { hideFromPenulis, isEditorOrAbove, isStaffRole, publishedOrEditor, roleOf } from '../access'
import { PAGE_BLOCKS } from '../blocks'
import { htmlField } from '../fields/html'
import { RESERVED_SLUGS, slugField } from '../fields/slug'
import { previewURL, publicPath } from '../lib/preview'
import { newDraftHook, placeholderTitleValidate } from '../lib/new-draft'
import { SYSTEM_KEYS, SYSTEM_PAGES, isSystemKey, systemSlug } from '../lib/system-pages'

/**
 * Every page of the website, built from blocks (BUILD-NOTES §12 + §14).
 * - System pages (system_key set: home, penaung, ketelusan, ajk, berita): created by `pnpm migrate:blocks` / the seed,
 *   served by the static routes (/, /penaung, …). Slug and system_key are fixed; they cannot be deleted.
 * - Other pages ("Tambah baharu"): served at /<slug> by src/app/(frontend)/[slug].
 */

/**
 * Editors may delete normal pages only.
 * - One document (`id` given: "Padam" in the doc menu, DELETE /api/pages/<id>): a Where constraint, so Payload hides
 *   "Padam" on system pages and refuses the request.
 * - Bulk delete from the list (no `id`): allowed here so the system pages stay in the selection and
 *   preventSystemDelete answers each one with the Malay reason (else the list said "0 Halaman berjaya dipadam.").
 *   preventSystemDelete (beforeDelete) is the real guard in both cases.
 */
const deleteAccess: Access = ({ id, req: { user } }) => {
  const r = roleOf(user)
  if (!isStaffRole(r)) return false
  if (id === undefined || id === null) return true
  return { system_key: { exists: false } }
}

/** "Borang minat Penaung" has fixed ids (#minat, #kat) and feeds the Penaung enquiries: only on the Penaung Dakwah page. */
const PAGE_ONLY_BLOCKS: Record<string, string> = { 'penaung-form': 'penaung' }

/** Fields that only the migration/seed may set, and never change afterwards. */
const systemOnly: FieldAccess = () => false
/** Slug is editable on normal pages, read-only on system pages. */
const slugUpdate: FieldAccess = ({ doc }) => !isSystemKey((doc as { system_key?: unknown } | undefined)?.system_key)

/** Keep system_key + slug of system pages fixed, whatever the request sends; only the migration may create one. */
const guardSystemPages: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  const key = (originalDoc as { system_key?: unknown } | undefined)?.system_key
  if (operation === 'update' && isSystemKey(key)) {
    data.system_key = key
    data.slug = SYSTEM_PAGES[key].slug
    return data
  }
  const wanted = data.system_key
  if (isSystemKey(wanted) && operation === 'create' && req.context?.allowSystemPage) {
    data.slug = SYSTEM_PAGES[wanted].slug
    return data
  }
  data.system_key = null
  return data
}

const preventSystemDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const doc = await req.payload.db.findOne({ collection: 'pages', req, where: { id: { equals: id } } })
  if (isSystemKey((doc as { system_key?: unknown } | null)?.system_key)) {
    throw new APIError('Halaman utama laman web (Laman Utama, Penaung Dakwah, Ketelusan, AJK, Berita) tidak boleh dipadam. Sorok blok yang tidak mahu dipapar.', 403)
  }
}

/**
 * System pages cannot be unpublished ("Nyahterbit", also from the list's bulk action): the route would answer 404
 * (BUILD-NOTES §14.2). Saving a draft (autosave / Simpan draf, `draft: true`) is still allowed.
 */
const preventSystemUnpublish: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== 'update') return args
  const a = args as { id?: number | string; where?: Where; draft?: boolean; data?: { _status?: unknown } }
  if (a.draft || a.data?._status !== 'draft') return args
  const target: Where | undefined = a.id != null ? { id: { equals: a.id } } : a.where
  if (!target) return args
  const hit = await req.payload.find({
    collection: 'pages',
    where: { and: [target, { system_key: { exists: true } }] },
    depth: 0,
    limit: 1,
    pagination: false,
    overrideAccess: true,
    req,
  })
  if (hit.docs.length) {
    throw new APIError('Halaman utama laman web (Laman Utama, Penaung Dakwah, Ketelusan, AJK, Berita) tidak boleh dinyahterbit. Sorok blok yang tidak mahu dipapar.', 403)
  }
  return args
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Halaman', plural: 'Halaman' },
  admin: {
    group: GROUP.pages,
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
    hidden: hideFromPenulis,
    // Short on purpose: Payload repeats it at the top of every page's edit screen.
    description: 'Semua halaman laman web. Buka satu halaman untuk tambah, susun, sorok atau ubah bahagiannya (blok).',
    components: {
      edit: { UnpublishButton: '/admin/components/SystemPageControls#PageUnpublishButton' },
    },
    preview: (doc) => {
      const p = publicPath({ collection: 'pages', data: doc })
      return p ? previewURL(p) : null
    },
  },
  // System pages carry fixed createdAt dates in 2013, so they list first (Laman Utama, Penaung Dakwah, …).
  defaultSort: 'createdAt',
  versions: {
    drafts: { autosave: { interval: 800 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  hooks: {
    // "Tambah baharu": placeholder title (so Live Preview works at once) + clean-up of untouched drafts.
    beforeOperation: [newDraftHook('pages'), preventSystemUnpublish],
    beforeChange: [guardSystemPages],
    beforeDelete: [preventSystemDelete],
  },
  access: {
    // Public visitors and Penulis only see published pages.
    read: publishedOrEditor,
    readVersions: isEditorOrAbove,
    create: isEditorOrAbove,
    update: isEditorOrAbove,
    delete: deleteAccess,
  },
  fields: [
    { name: 'title', type: 'text', label: 'Tajuk halaman', required: true, validate: placeholderTitleValidate('pages') },
    (() => {
      const f = slugField({
        collection: 'pages',
        editable: true,
        reserved: RESERVED_SLUGS,
        lockedSlug: (doc) => systemSlug(doc?.system_key),
      }) as Extract<Field, { name: string; type: 'text' }>
      return {
        ...f,
        access: { update: slugUpdate },
        // System pages: "fixed address" instead of "can be changed" (the field is read-only there).
        admin: { ...f.admin, components: { Description: '/admin/components/SystemPageControls#PageSlugDescription' } },
      } as Field
    })(),
    {
      name: 'system_key',
      type: 'select',
      label: 'Halaman sistem',
      options: SYSTEM_KEYS.map((k) => ({ label: SYSTEM_PAGES[k].title, value: k })),
      index: true,
      access: { create: systemOnly, update: systemOnly },
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Halaman utama laman web: alamatnya tetap dan ia tidak boleh dipadam.',
        condition: (data) => Boolean(data?.system_key),
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Kandungan',
          description:
            'Susun blok dari atas ke bawah. Tarik ⋮⋮ untuk ubah turutan. Tanda "Sorok blok ini" untuk menyembunyikan satu bahagian tanpa memadamnya. Jika blok pertama bukan Hero atau Tajuk halaman, tajuk halaman dipapar dalam jalur biru di atas.',
          fields: [
            {
              name: 'content_mode',
              type: 'radio',
              label: 'Bina halaman dengan',
              defaultValue: 'blocks',
              options: [
                { label: 'Blok (biasa)', value: 'blocks' },
                { label: 'HTML penuh (tampal reka bentuk sendiri)', value: 'html' },
              ],
              admin: {
                layout: 'horizontal',
                description:
                  'HTML penuh: satu HTML menggantikan semua blok di bawah menu dan di atas kaki laman. Blok tidak dipadam; pilih "Blok" semula untuk kembali.',
              },
            },
            htmlField('page_html', 'HTML halaman', { required: true, condition: (d) => d?.content_mode === 'html' }),
            {
              name: 'layout',
              type: 'blocks',
              label: 'Blok halaman',
              labels: { singular: 'Blok', plural: 'Blok' },
              blocks: PAGE_BLOCKS,
              // Page-only blocks are offered (and accepted on save) only on their own system page.
              filterOptions: ({ data }) => {
                const key = (data as { system_key?: unknown } | undefined)?.system_key
                return PAGE_BLOCKS.map((b) => b.slug).filter((slug) => !PAGE_ONLY_BLOCKS[slug] || PAGE_ONLY_BLOCKS[slug] === key)
              },
              admin: { initCollapsed: true, condition: (data) => (data as { content_mode?: string })?.content_mode !== 'html' },
            },
            {
              type: 'collapsible',
              label: 'Petikan di kaki halaman (pilihan)',
              admin: { initCollapsed: true, description: 'Petikan dalam jalur di atas footer, cth. hadis di laman utama.' },
              fields: [
                {
                  name: 'footer_quote',
                  type: 'textarea',
                  label: 'Petikan',
                  admin: { description: 'Tanpa tanda petik; ia ditambah sendiri.' },
                },
                { name: 'footer_quote_cite', type: 'text', label: 'Sumber petikan', admin: { description: 'Cth. "HR al-Bukhari".' } },
              ],
            },
          ],
        },
        {
          label: 'Kongsi & carian',
          description: 'Apa yang keluar di Google dan apabila pautan dikongsi di WhatsApp atau Facebook.',
          fields: [
            {
              name: 'meta_description',
              type: 'textarea',
              label: 'Penerangan ringkas',
              maxLength: 300,
              admin: { description: 'Satu atau dua ayat (sehingga 160 aksara paling baik).' },
            },
            {
              name: 'share_image',
              type: 'upload',
              relationTo: 'media',
              label: 'Gambar perkongsian',
              admin: { description: 'Pilihan. Jika kosong, gambar hero digunakan.' },
            },
          ],
        },
      ],
    },
  ],
}
