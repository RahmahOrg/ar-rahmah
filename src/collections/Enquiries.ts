import type { CollectionConfig, Where } from 'payload'
import { GROUP } from '../admin/groups'
import { hideFromPenulis, isEditorOrAbove, isStaffRole, roleOf } from '../access'
import { notifyNewEnquiry } from '../lib/notify-enquiry'
import { logActivity } from '../lib/activity'

/** One CSV cell: quoted, and text that Excel would run as a formula (= + - @) is prefixed with '. */
const cell = (v: unknown): string => {
  let s = v === null || v === undefined ? '' : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

const klDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))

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
    components: { beforeListTable: ['/admin/components/ExportEnquiries#ExportEnquiries'] },
  },
  endpoints: [
    {
      // GET /api/enquiries/export[?status=Baharu]: CSV (UTF-8 with BOM so Excel shows Malay text correctly).
      path: '/export',
      method: 'get',
      handler: async (req) => {
        if (!isStaffRole(roleOf(req.user))) return Response.json({ error: 'forbidden' }, { status: 403 })
        const status = new URL(req.url ?? 'http://x').searchParams.get('status')
        const where: Where = status && (ENQUIRY_STATUSES as readonly string[]).includes(status) ? { status: { equals: status } } : {}
        const r = await req.payload.find({ collection: 'enquiries', where, sort: '-createdAt', pagination: false, depth: 0, req, overrideAccess: false })
        const head = ['Tarikh', 'Nama', 'Syarikat / organisasi', 'Telefon', 'E-mel', 'Kategori', 'Mesej', 'Status', 'Setuju PDPA']
        const rows = r.docs.map((d) =>
          [klDate(d.createdAt), d.name, d.org, d.tel, d.email, d.tier, d.msg, d.status, d.pdpa_consent ? 'Ya' : 'Tidak'].map(cell).join(','),
        )
        const csv = '\uFEFF' + [head.map(cell).join(','), ...rows].join('\r\n')
        const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date())
        await logActivity(req, {
          action: 'export',
          targetSlug: 'enquiries',
          targetLabel: 'Pertanyaan Penaung',
          title: `${r.docs.length} pertanyaan${status ? ` (${status})` : ''}`,
        })
        return new Response(csv, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="pertanyaan-penaung-${day}.csv"`,
            'Cache-Control': 'no-store',
          },
        })
      },
    },
  ],
  // New enquiry -> e-mail to the admins (src/lib/notify-enquiry.ts).
  hooks: { afterChange: [notifyNewEnquiry] },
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
