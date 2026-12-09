/* BCL payment webhook (server only). BUILD-NOTES §15.
 *
 * BCL posts JSON to each form's webhook URL (BCL: Forms › Edit › Advanced › Webhook Settings) when a payment
 * succeeds or fails. Documented payload (docs.bcl.my/webhook-payment-form):
 *   { event: 'payment-success', data: { record_id, formable_id, form_title, form_url,
 *     main_data: { order_number, amount, subtotal_amount, status (3 = success), is_paid (1), created_at } } }
 * BCL does NOT sign webhooks and does not retry failed deliveries. The URL therefore carries a secret key
 * (derived from PAYLOAD_SECRET unless BCL_WEBHOOK_KEY is set), and each record_id is stored once.
 */
import { createHmac, timingSafeEqual } from 'crypto'
import { parseBcl } from './bcl'

export function bclWebhookKey(): string | null {
  const own = process.env.BCL_WEBHOOK_KEY?.trim()
  if (own) return own
  const secret = process.env.PAYLOAD_SECRET
  if (!secret) return null
  return createHmac('sha256', secret).update('ar-rahmah:bcl-webhook').digest('hex').slice(0, 40)
}

export function keyMatches(given: string | null | undefined): boolean {
  const key = bclWebhookKey()
  if (!key || !given) return false
  const a = Buffer.from(key)
  const b = Buffer.from(String(given))
  return a.length === b.length && timingSafeEqual(a, b)
}

export function bclWebhookUrl(): string | null {
  const key = bclWebhookKey()
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  if (!key || !base) return null
  return `${base}/api/bcl-payments/webhook?key=${key}`
}

export type BclPaid = {
  recordId: string
  amount: number
  paidAt: string | null
  formId: number | null
  formTitle: string | null
  formUrl: string | null
  /** BeriSalam form slug (form.form_code), matched against the slug in the campaign's form link. */
  formCode: string | null
}

const num = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

/** "DD/MM/YYYY HH:MM:SS" in Malaysia time → ISO, or null. */
function bclDate(v: unknown): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(v ?? '').trim())
  if (!m) return null
  const d = new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:${m[6] ?? '00'}+08:00`)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

/**
 * A successful payment from a webhook body, or null when the body is another event, unpaid or malformed.
 * Amount: the donation itself (subtotal_amount, before any fee the payer covers); falls back to amount.
 */
export function parsePaidWebhook(body: unknown): BclPaid | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Record<string, unknown>
  if (b.transaction && typeof b.transaction === 'object') return parseBeriSalam(b)
  const data = (b.data && typeof b.data === 'object' ? b.data : b) as Record<string, unknown>
  const md = (data.main_data && typeof data.main_data === 'object' ? data.main_data : {}) as Record<string, unknown>
  const event = typeof b.event === 'string' ? b.event : ''
  const paid = String(md.is_paid ?? '') === '1' || Number(md.status) === 3
  if (!paid || (event && event !== 'payment-success')) return null
  const recordId = String(data.record_id ?? md.order_number ?? '').trim()
  const amount = num(md.subtotal_amount) ?? num(md.amount)
  if (!recordId || amount === null || amount <= 0) return null
  return {
    recordId: recordId.slice(0, 100),
    amount: Math.round(amount * 100) / 100,
    paidAt: bclDate(md.created_at),
    formId: num(data.formable_id ?? data.form_id),
    formTitle: typeof data.form_title === 'string' ? data.form_title.slice(0, 200) : null,
    formUrl: typeof data.form_url === 'string' && data.form_url ? data.form_url.slice(0, 500) : null,
    formCode: null,
  }
}

/** "YYYY-MM-DD HH:MM:SS" in Malaysia time → ISO, or null. */
function isoMyt(v: unknown): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(v ?? '').trim())
  if (!m) return null
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? '00'}+08:00`)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

/**
 * BeriSalam (console.berisalam.com) webhook, seen 2026-12-09:
 *   { module, tenant, form: { form_code, form_title },
 *     transaction: { transaction_id 'D-1234', transaction_status 'Successful', transaction_amount, transaction_datetime
 *                    'YYYY-MM-DD HH:MM:SS' MYT, transaction_payment_gateway_fees, … },
 *     donation: [{ donation_campaign, donation_package, donation_quantity, donation_amount, donation_total }],
 *     participant: {…}, custom_fields: [...], fpx: {…}, receipt: {…} }
 * The "Test webhook" button sends module 'Webhook_Test'; those are never counted.
 * Amount: the sum of donation_total (the donation itself), else transaction_amount.
 */
function parseBeriSalam(b: Record<string, unknown>): BclPaid | null {
  if (/test/i.test(String(b.module ?? ''))) return null
  const t = b.transaction as Record<string, unknown>
  if (String(t.transaction_status ?? '').trim().toLowerCase() !== 'successful') return null
  const recordId = String(t.transaction_id ?? '').trim()
  const lines = Array.isArray(b.donation) ? (b.donation as Record<string, unknown>[]) : []
  const fromLines = lines.reduce((sum, l) => sum + (num(l?.donation_total) ?? 0), 0)
  const amount = fromLines > 0 ? fromLines : num(t.transaction_amount)
  if (!recordId || recordId === '0' || amount === null || amount <= 0) return null
  const form = (b.form && typeof b.form === 'object' ? b.form : {}) as Record<string, unknown>
  const code = typeof form.form_code === 'string' ? form.form_code.trim().toLowerCase() : ''
  return {
    recordId: recordId.slice(0, 100),
    amount: Math.round(amount * 100) / 100,
    paidAt: isoMyt(t.transaction_datetime) ?? isoMyt(t.transaction_created_at),
    formId: null,
    formTitle: typeof form.form_title === 'string' ? form.form_title.slice(0, 200) : null,
    formUrl: null,
    formCode: code ? code.slice(0, 200) : null,
  }
}

/** The form slug in a campaign's form link (…/form/<slug>), lower case. */
const slugOf = (input: string | null | undefined) => parseBcl(input)?.form.split('/').pop()?.toLowerCase() ?? null

type CampaignRef = { id: number; bcl_url?: string | null; funding?: { bcl_form_id?: number | null } | null }

/** Which campaign a payment belongs to: the "ID borang BCL" first, else the same form link. */
export function matchCampaign(p: BclPaid, campaigns: CampaignRef[]): number | null {
  if (p.formId !== null) {
    const byId = campaigns.find((c) => c.funding?.bcl_form_id === p.formId)
    if (byId) return byId.id
  }
  const form = parseBcl(p.formUrl)?.form
  if (form) {
    const byUrl = campaigns.find((c) => parseBcl(c.bcl_url)?.form === form)
    if (byUrl) return byUrl.id
  }
  if (p.formCode) {
    const byCode = campaigns.find((c) => slugOf(c.bcl_url) === p.formCode)
    if (byCode) return byCode.id
  }
  return null
}
