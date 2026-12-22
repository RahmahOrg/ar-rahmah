import type { Access, CollectionConfig, PayloadRequest } from 'payload'
import { GROUP } from '../admin/groups'
import { isEditorOrAbove, roleOf } from '../access'
import { ACTIVITY_SLUG } from '../lib/activity'
import { beriSalamFormFor } from '../lib/berisalam'
import { bclWebhookUrl, keyMatches, matchCampaign, parsePaidWebhook } from '../lib/bcl-webhook'

const isManager: Access = ({ req: { user } }) => {
  const r = roleOf(user)
  return r === 'super-admin' || r === 'admin'
}

function parseBody(text: string): unknown {
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    // Some senders post form-encoded data, either flat fields or a JSON string inside.
    const params = new URLSearchParams(text)
    const raw = params.get('payload') ?? params.get('data')
    if (raw) {
      try {
        return JSON.parse(raw)
      } catch {
        /* fall through */
      }
    }
    const flat = Object.fromEntries(params.entries())
    return Object.keys(flat).length ? flat : null
  }
}

/**
 * A webhook call we did not count (another event, unpaid, or a shape we do not know yet, e.g. BeriSalam's).
 * Keep a copy in Log aktiviti so Super Admin/Admin can see exactly what was sent and the parser can be adapted.
 */
/** Hide donor details and the webhook key before keeping a copy. */
function redact(text: string): string {
  if (!text) return '(kosong)'
  try {
    const b = JSON.parse(text) as Record<string, unknown>
    for (const k of ['participant', 'custom_fields', 'manual_bank_transfer']) if (k in b) b[k] = '[disembunyikan]'
    return JSON.stringify(b).replace(/key=[A-Za-z0-9]+/g, 'key=***')
  } catch {
    return text.replace(/key=[A-Za-z0-9]+/g, 'key=***')
  }
}

async function recordIgnored(req: PayloadRequest, text: string): Promise<void> {
  try {
    await req.payload.create({
      collection: ACTIVITY_SLUG,
      overrideAccess: true,
      context: { skipActivity: true },
      data: {
        actor_label: 'Webhook borang (BeriSalam)',
        action: 'webhook',
        target_label: 'Sumbangan dalam talian',
        target_slug: 'bcl-payments',
        title: 'Webhook diterima tetapi tidak dikira',
        changed: redact(text).slice(0, 4000),
        count: 1,
      },
    })
  } catch (err) {
    req.payload.logger.error({ err }, 'Webhook: gagal simpan salinan')
  }
}

/**
 * Successful BCL payments, one row per order (record_id). Filled by the BCL webhook; Super Admin/Admin may add,
 * fix or delete rows by hand. Campaign pages add up the rows of their campaign for "RM x terkumpul".
 */
export const BclPayments: CollectionConfig = {
  slug: 'bcl-payments',
  labels: { singular: 'Sumbangan dalam talian', plural: 'Sumbangan dalam talian' },
  defaultSort: '-paid_at',
  admin: {
    group: GROUP.campaigns,
    useAsTitle: 'record_id',
    defaultColumns: ['record_id', 'campaign', 'amount', 'paid_at', 'source'],
    listSearchableFields: ['record_id', 'form_title'],
    // Staff see payments inside each campaign (Kutipan dana › Sumbangan diterima). The full list stays for
    // Super Admin/Admin, e.g. to give a campaign to a payment that was not matched.
    hidden: ({ user }) => !['super-admin', 'admin'].includes(roleOf(user) ?? ''),
    description:
      'Bayaran berjaya dari borang BeriSalam, masuk automatik melalui webhook. Jumlah setiap kempen dikira dari senarai ini. Baris tanpa kempen: pilih kempennya supaya dikira.',
  },
  access: {
    read: isEditorOrAbove,
    create: isManager,
    update: isManager,
    delete: isManager,
  },
  endpoints: [
    {
      // POST /api/bcl-payments/webhook?key=… (from BCL; no login). Always answers 200 for well-formed calls so BCL
      // does not treat ignored events as failures.
      path: '/webhook',
      method: 'post',
      handler: async (req) => {
        const key = new URL(req.url ?? 'http://x').searchParams.get('key')
        if (!keyMatches(key)) return Response.json({ ok: false, error: 'unauthorised' }, { status: 401 })
        const text = req.text ? await req.text() : ''
        const paid = parsePaidWebhook(parseBody(text))
        if (!paid) {
          await recordIgnored(req, text)
          return Response.json({ ok: true, ignored: true })
        }
        const { payload } = req
        const exists = await payload.count({ collection: 'bcl-payments', where: { record_id: { equals: paid.recordId } }, overrideAccess: true })
        if (exists.totalDocs) return Response.json({ ok: true, duplicate: true })
        const campaigns = await payload.find({
          collection: 'campaigns',
          limit: 500,
          pagination: false,
          depth: 0,
          overrideAccess: true,
          select: { bcl_url: true, funding: true },
        })
        const campaign = matchCampaign(paid, campaigns.docs)
        try {
          await payload.create({
            collection: 'bcl-payments',
            overrideAccess: true,
            data: {
              record_id: paid.recordId,
              campaign,
              amount: paid.amount,
              paid_at: paid.paidAt ?? new Date().toISOString(),
              form_id: paid.formId,
              form_title: paid.formTitle,
              form_url: paid.formUrl,
              source: 'webhook',
            },
          })
        } catch (err) {
          // A parallel delivery of the same order hits the unique index: that is fine.
          const again = await payload.count({ collection: 'bcl-payments', where: { record_id: { equals: paid.recordId } }, overrideAccess: true })
          if (again.totalDocs) return Response.json({ ok: true, duplicate: true })
          payload.logger.error({ err }, 'BCL webhook: gagal simpan bayaran')
          return Response.json({ ok: false }, { status: 500 })
        }
        return Response.json({ ok: true, campaign })
      },
    },
    {
      // GET /api/bcl-payments/summary?campaign=ID: totals for the campaign edit screen.
      path: '/summary',
      method: 'get',
      handler: async (req) => {
        const r = roleOf(req.user)
        if (!r || r === 'penulis') return Response.json({ error: 'forbidden' }, { status: 403 })
        const id = Number(new URL(req.url ?? 'http://x').searchParams.get('campaign'))
        let total = 0
        let count = 0
        if (Number.isFinite(id) && id > 0) {
          const rows = await req.payload.find({
            collection: 'bcl-payments',
            where: { campaign: { equals: id } },
            pagination: false,
            depth: 0,
            overrideAccess: true,
            select: { amount: true },
          })
          count = rows.docs.length
          total = rows.docs.reduce((s, d) => s + (d.amount ?? 0), 0)
        }
        // BeriSalam's own figures for the campaign's form (no webhook needed). bcl_url comes from the editor's form when
        // given (?form=), so a link pasted but not yet saved shows straight away.
        let beriSalam: { raised: number; target: number; title: string } | null = null
        let formLink = new URL(req.url ?? 'http://x').searchParams.get('form')
        if (!formLink && Number.isFinite(id) && id > 0) {
          const c = await req.payload
            .findByID({ collection: 'campaigns', id, draft: true, depth: 0, overrideAccess: true, select: { bcl_url: true } })
            .catch(() => null)
          formLink = c?.bcl_url ?? null
        }
        const form = await beriSalamFormFor(formLink)
        if (form) beriSalam = { raised: form.raised, target: form.target, title: form.title }
        const canSeeUrl = r === 'super-admin' || r === 'admin'
        return Response.json({
          total: Math.round(total * 100) / 100,
          count,
          beriSalam,
          webhookUrl: canSeeUrl ? bclWebhookUrl() : null,
        })
      },
    },
  ],
  fields: [
    { name: 'record_id', type: 'text', label: 'No. pesanan', required: true, unique: true, index: true },
    { name: 'campaign', type: 'relationship', relationTo: 'campaigns', label: 'Kempen', index: true },
    { name: 'amount', type: 'number', label: 'Jumlah (RM)', required: true, min: 0 },
    { name: 'paid_at', type: 'date', label: 'Tarikh bayar', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    {
      name: 'source',
      type: 'select',
      label: 'Sumber',
      defaultValue: 'manual',
      options: [
        { label: 'Webhook BeriSalam', value: 'webhook' },
        { label: 'Manual', value: 'manual' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'form_title', type: 'text', label: 'Borang BeriSalam', admin: { position: 'sidebar', readOnly: true } },
    { name: 'form_id', type: 'number', label: 'ID borang BeriSalam', admin: { position: 'sidebar', readOnly: true } },
    { name: 'form_url', type: 'text', label: 'Pautan borang', admin: { position: 'sidebar', readOnly: true } },
  ],
}
