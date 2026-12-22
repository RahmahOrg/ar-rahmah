import type { CollectionConfig, PayloadRequest } from 'payload'
import { GROUP } from '../admin/groups'
import { hideFromPenulis, isEditorOrAbove, isStaffRole, publishedOrEditor, roleOf } from '../access'
import { slugField } from '../fields/slug'
import { BCL_INVALID, bclEmbedUrl } from '../lib/bcl'
import { previewURL, publicPath } from '../lib/preview'
import { newDraftHook, placeholderTitleValidate } from '../lib/new-draft'
import { fetchBeriSalamForms, linkForms } from '../lib/berisalam'
import { syncBeriSalamCampaigns } from '../lib/berisalam-sync'

/** Every campaign (drafts too, latest version) with its form link, to tell which BeriSalam forms are taken. */
async function allCampaignLinks(req: PayloadRequest) {
  const found = await req.payload.find({
    collection: 'campaigns',
    draft: true,
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
    select: { title: true, bcl_url: true },
  })
  return found.docs as Array<{ id: number; title?: string | null; bcl_url?: string | null }>
}

/** Donation campaigns. Each has its own page /kempen/<slug> with the campaign's BCL form embedded. */
export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  labels: { singular: 'Kempen', plural: 'Kempen' },
  orderable: true,
  admin: {
    group: GROUP.campaigns,
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'show_on_home', '_status'],
    listSearchableFields: ['title', 'summary'],
    hidden: hideFromPenulis,
    components: { beforeList: ['/admin/components/BeriSalamSync#BeriSalamSync'] },
    description:
      'Kempen sumbangan. Setiap kempen ada halaman sendiri (/kempen/nama-kempen) dengan borang BeriSalam. Tarik ikon ⋮⋮ untuk menyusun turutan; tiga teratas yang aktif dipapar dahulu.',
    preview: (doc) => {
      const p = publicPath({ collection: 'campaigns', data: doc })
      return p ? previewURL(p) : null
    },
  },
  versions: {
    drafts: { autosave: { interval: 800 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  hooks: {
    // "Tambah baharu": placeholder title (so Live Preview works at once) + clean-up of untouched drafts.
    beforeOperation: [newDraftHook('campaigns')],
  },
  endpoints: [
    {
      // GET /api/campaigns/berisalam-forms: active BeriSalam forms of the organisation, each with the campaign that
      // already uses it (or null). For the BeriSalam box above the Kempen list.
      path: '/berisalam-forms',
      method: 'get',
      handler: async (req) => {
        if (!isStaffRole(roleOf(req.user))) return Response.json({ error: 'forbidden' }, { status: 403 })
        const fresh = new URL(req.url ?? 'http://x').searchParams.has('fresh')
        const list = await fetchBeriSalamForms({ fresh })
        if (!list.ok) return Response.json(list)
        return Response.json({ ...list, forms: linkForms(list.forms, await allCampaignLinks(req)) })
      },
    },
    {
      // POST /api/campaigns/berisalam-sync: "Segerakkan sekarang" in the Kempen list (the task also runs every 3 minutes).
      path: '/berisalam-sync',
      method: 'post',
      handler: async (req) => {
        if (!isStaffRole(roleOf(req.user))) return Response.json({ error: 'forbidden' }, { status: 403 })
        return Response.json(await syncBeriSalamCampaigns(req.payload))
      },
    },
  ],
  access: {
    // Public visitors and Penulis only see published campaigns.
    read: publishedOrEditor,
    readVersions: isEditorOrAbove,
    create: isEditorOrAbove,
    update: isEditorOrAbove,
    delete: isEditorOrAbove,
  },
  fields: [
    { name: 'title', type: 'text', label: 'Nama kempen', required: true, validate: placeholderTitleValidate('campaigns') },
    slugField({ collection: 'campaigns' }),
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'Aktif',
      options: [
        { label: 'Aktif (borang dibuka)', value: 'Aktif' },
        { label: 'Tamat (borang ditutup)', value: 'Tamat' },
      ],
      admin: { position: 'sidebar', description: 'Kempen yang tamat masih dipapar, tetapi tanpa borang sumbangan.' },
    },
    {
      // Set when the BeriSalam sync ended this campaign because its form was switched off; lets the sync reopen it.
      name: 'berisalam_closed',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    {
      // What the BeriSalam sync copied last (description hash, picture link, end date), so a field the admin
      // cleared on purpose is not filled again with the same content. See src/lib/berisalam-content.ts.
      name: 'berisalam_src',
      type: 'json',
      admin: { hidden: true },
    },
    {
      name: 'end_date',
      type: 'date',
      label: 'Tarikh tutup',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
        description: 'Pilihan. Selepas tarikh ini kempen dianggap tamat secara automatik.',
      },
    },
    {
      name: 'show_on_home',
      type: 'checkbox',
      label: 'Papar di laman utama',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Kad kempen keluar di bahagian "Kempen semasa" laman utama (maksimum 3).' },
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Ringkasan',
      admin: { description: 'Satu atau dua ayat di bawah tajuk dan pada kad kempen.' },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      label: 'Gambar utama',
      admin: { description: 'Gambar besar di atas halaman kempen dan pada kad. Gambar mendatar (landskap) paling sesuai.' },
    },
    {
      name: 'facts',
      type: 'array',
      label: 'Fakta ringkas',
      labels: { singular: 'Fakta', plural: 'Fakta ringkas' },
      maxRows: 4,
      admin: {
        description: 'Pilihan. Jalur maklumat di bawah tajuk, cth. Lokasi / Tarikh / Sasaran.',
        initCollapsed: false,
        components: { RowLabel: '/admin/components/RowLabel#LabelValueRowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'Label', required: true, admin: { width: '40%', placeholder: 'Lokasi' } },
            { name: 'value', type: 'text', label: 'Nilai', required: true, admin: { width: '60%', placeholder: 'Chiang Rai, Thailand' } },
          ],
        },
      ],
    },
    {
      name: 'body',
      type: 'richText',
      label: 'Kisah kempen',
      admin: { description: 'Pilihan. Cerita, keperluan dan cara dana digunakan. Dipapar sebelum borang sumbangan.' },
    },
    {
      name: 'bcl_url',
      type: 'text',
      label: 'Borang BeriSalam',
      admin: {
        description:
          'Diisi automatik: setiap borang aktif di BeriSalam (console.berisalam.com) menjadi kempen sendiri dalam masa beberapa minit. Tampal pautan di sini hanya untuk borang dari akaun BeriSalam lain.',
        placeholder: 'https://arrahmahmalaysia.org/form/nama-borang',
      },
      hooks: {
        // Store the normalised embed link (…/embed/form/<slug>). Anything unparseable is kept so validation can explain.
        beforeValidate: [({ value }) => (typeof value === 'string' && value.trim() ? (bclEmbedUrl(value) ?? value.trim()) : null)],
      },
      validate: (value: unknown) => {
        if (value === null || value === undefined || value === '') return true
        return bclEmbedUrl(String(value)) ? true : BCL_INVALID
      },
    },
    {
      // Fundraising progress (BUILD-NOTES §15). Total = "Kutipan lain" + BCL payments of this campaign (webhook).
      name: 'funding',
      type: 'group',
      label: 'Kutipan dana',
      admin: {
        description:
          'Pilihan. Isi sasaran untuk papar bar kemajuan "RM x terkumpul" di halaman dan kad kempen. Bayaran dalam talian (BeriSalam) dikira automatik.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'target', type: 'number', label: 'Sasaran (RM)', min: 0, admin: { width: '50%', placeholder: '50000' } },
            {
              name: 'offline',
              type: 'number',
              label: 'Kutipan lain (RM)',
              min: 0,
              admin: { width: '50%', description: 'Tunai, pindahan bank, atau kutipan sebelum webhook BeriSalam disambung.' },
            },
          ],
        },
        { name: 'show_progress', type: 'checkbox', label: 'Papar bar kemajuan di laman', defaultValue: true },
        {
          name: 'bcl_form_id',
          type: 'number',
          label: 'ID borang BeriSalam',
          // BCL's numeric form id (formable_id). BeriSalam payments match by form slug instead, so this stays hidden;
          // the column is kept so no data is dropped on schema sync.
          admin: { hidden: true },
        },
        {
          name: 'status_view',
          type: 'ui',
          admin: { components: { Field: '/admin/components/FundingStatus#FundingStatus' } },
        },
        {
          // Virtual list (no column): every online payment linked to this campaign, newest first.
          name: 'payments',
          type: 'join',
          collection: 'bcl-payments',
          on: 'campaign',
          label: 'Sumbangan diterima',
          access: { read: ({ req: { user } }) => isStaffRole(roleOf(user)) },
          defaultSort: '-paid_at',
          defaultLimit: 20,
          admin: {
            allowCreate: false,
            defaultColumns: ['paid_at', 'record_id', 'amount', 'source'],
            description: 'Masuk automatik dari BeriSalam setiap kali bayaran berjaya. Klik satu baris untuk butiran.',
          },
        },
      ],
    },
  ],
}
