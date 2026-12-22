/* BeriSalam (console.berisalam.com) form list. Server only (it calls BeriSalam).
 *
 * BeriSalam's public API lists the active forms of one organisation:
 *   GET https://console.berisalam.com/api/frontend-app/forms/organisation-info/<organisation id>
 * The campaign editor uses it to offer a "Pilih borang" list, and the campaign list uses it to show forms that
 * have no campaign yet. Pasting a form link by hand still works when BeriSalam cannot be reached.
 */
import { parseBcl } from './bcl'

const API_BASE = (process.env.BERISALAM_API_BASE || 'https://console.berisalam.com/api/frontend-app/forms/organisation-info').replace(/\/+$/, '')
/** Ar Rahmah's organisation id on BeriSalam. */
export const BERISALAM_ORG_ID = process.env.BERISALAM_ORG_ID || 'pertubuhan_arrahmah_malaysia'

const CACHE_MS = 60 * 1000
const TIMEOUT_MS = 5000

export type BeriSalamForm = {
  /** Form slug, e.g. "ar-rahmah-malaysia". */
  code: string
  title: string
  /** Normal form link (…/form/<code>). */
  url: string
  /** Embed link (…/embed/form/<code>), the value the campaign stores. */
  embed: string
  /** Sum of the targets of the form's BeriSalam campaigns, 0 when none. */
  target: number
  /** Successful payments in BeriSalam (RM). */
  raised: number
  /** The first paragraph of the form's description as plain text (max 300 characters), or ''. */
  description: string
  /** The form's description as BeriSalam stores it (HTML), or ''. Becomes the campaign story. */
  descriptionHtml: string
  /** The form's picture (https link), or ''. */
  image: string
  /** Last day of the form (YYYY-MM-DD) when every BeriSalam campaign in it has an end date, else null. */
  endDate: string | null
}

export type BeriSalamList = { ok: true; organisation: string; forms: BeriSalamForm[] } | { ok: false; error: string }

/** HTML -> short plain text for the campaign summary. */
const plain = (v: unknown) => {
  if (typeof v !== 'string') return ''
  const t = v
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
  return t.length > 300 ? `${t.slice(0, 297).trimEnd()}...` : t
}

const httpsUrl = (v: unknown) => {
  if (typeof v !== 'string' || !v.trim()) return ''
  try {
    const u = new URL(v.trim())
    return u.protocol === 'https:' ? u.toString() : ''
  } catch {
    return ''
  }
}

/** The form ends when all of its BeriSalam campaigns have an end date: the latest one. Open-ended -> null. */
const endDateOf = (v: unknown): string | null => {
  const list = (v as { data?: unknown })?.data ?? v
  if (!Array.isArray(list) || !list.length) return null
  let last: string | null = null
  for (const c of list as Array<Record<string, unknown>>) {
    const d = typeof c.end_date === 'string' ? c.end_date.slice(0, 10) : ''
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null
    if (!last || d > last) last = d
  }
  return last
}

/** The first paragraph of the description (the summary is one or two sentences), or all of it. */
const firstParagraph = (v: unknown) => {
  if (typeof v !== 'string') return v
  const m = v.match(/<p[^>]*>([\s\S]*?)<\/p>/i)
  return m && plain(m[1]) ? m[1] : v
}

const num = (v: unknown) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0
}

/** Turn BeriSalam's answer into our form list. Forms without a usable link are skipped. */
export function toBeriSalamForms(json: unknown): BeriSalamForm[] {
  const rows = (json as { campaigns?: unknown })?.campaigns
  if (!Array.isArray(rows)) return []
  const out: BeriSalamForm[] = []
  for (const r of rows as Array<Record<string, unknown>>) {
    const links = parseBcl(typeof r.url === 'string' ? r.url : null)
    const code = typeof r.code === 'string' ? r.code.trim() : ''
    if (!links || !code) continue
    out.push({
      code,
      title: (typeof r.title === 'string' && r.title.trim()) || code,
      url: links.form,
      embed: links.embed,
      target: num(r.targeted_amount),
      raised: num(r.transactions_sum),
      description: plain(firstParagraph(r.descriptions)),
      descriptionHtml: typeof r.descriptions === 'string' ? r.descriptions.trim() : '',
      image: httpsUrl(r.thumbnail),
      endDate: endDateOf(r.campaigns),
    })
  }
  return out
}

let cache: { at: number; value: BeriSalamList } | null = null
/** Last answer that worked, shown while BeriSalam is down (totals a little old rather than none). */
let lastGood: BeriSalamList | null = null
/** One call at a time: pages that render together share it. */
let inflight: Promise<BeriSalamList> | null = null

async function load(): Promise<BeriSalamList> {
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(BERISALAM_ORG_ID)}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    })
    if (!res.ok) {
      return { ok: false, error: res.status === 404 ? 'Organisasi tidak dijumpai di BeriSalam.' : `BeriSalam menjawab ${res.status}.` }
    }
    const json = (await res.json()) as { name?: unknown }
    return { ok: true, organisation: typeof json.name === 'string' ? json.name : '', forms: toBeriSalamForms(json) }
  } catch {
    return { ok: false, error: 'BeriSalam tidak dapat dihubungi. Cuba sebentar lagi.' }
  }
}

/**
 * Active BeriSalam forms of the organisation. Never throws.
 * - Cached for a minute, so pages call BeriSalam at most once a minute however busy the site is.
 * - When BeriSalam fails, pages get the last good list for the next minute (no retry storm, no slow pages).
 * - fresh: true (the sync) always asks BeriSalam and gets the real result, so it never acts on old data.
 */
export async function fetchBeriSalamForms(opts: { fresh?: boolean } = {}): Promise<BeriSalamList> {
  if (!opts.fresh && cache && Date.now() - cache.at < CACHE_MS) return cache.value
  if (!inflight) inflight = load().finally(() => (inflight = null))
  const value = await inflight
  if (value.ok) lastGood = value
  cache = { at: Date.now(), value: value.ok ? value : (lastGood ?? value) }
  return opts.fresh ? value : cache.value
}

/** The form slug a campaign's bcl_url points to, or null. */
export const formCodeOf = (bclUrl: string | null | undefined) => parseBcl(bclUrl)?.form.split('/').pop()?.toLowerCase() ?? null

export type CampaignLink = { id: number; title: string }

/** For each form, the campaign that already uses it (matched by form slug), or null. */
export function linkForms(
  forms: BeriSalamForm[],
  campaigns: Array<{ id: number; title?: string | null; bcl_url?: string | null }>,
): Array<BeriSalamForm & { campaign: CampaignLink | null }> {
  return forms.map((f) => {
    const c = campaigns.find((c) => formCodeOf(c.bcl_url) === f.code.toLowerCase())
    return { ...f, campaign: c ? { id: c.id, title: c.title || `Kempen ${c.id}` } : null }
  })
}

/** The BeriSalam form a campaign uses (from the cached list), or null when unknown or BeriSalam is down. */
export async function beriSalamFormFor(bclUrl: string | null | undefined): Promise<BeriSalamForm | null> {
  const code = formCodeOf(bclUrl)
  if (!code) return null
  const list = await fetchBeriSalamForms()
  return list.ok ? (list.forms.find((f) => f.code.toLowerCase() === code) ?? null) : null
}
