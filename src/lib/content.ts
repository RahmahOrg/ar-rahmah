/* Server-only content helpers (Payload local API). Use only in server components / server actions. */
import { cache } from 'react'
import { draftMode, headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SYSTEM_PAGES, type SystemKey } from './system-pages'
import { beriSalamFormFor } from './berisalam'
import type {
  AjkPage,
  Campaign,
  Centre,
  Committee,
  Donation,
  Enquiry,
  HomePage,
  Navigation,
  News,
  Page,
  PenaungPage,
  Programme,
  Report,
  SiteSetting,
  Spending,
  Stat,
  Tier,
  Transparency,
} from '@/payload-types'

export type {
  AjkPage,
  Campaign,
  Centre,
  Committee,
  Donation,
  Enquiry,
  HomePage,
  Navigation,
  News,
  Page,
  PenaungPage,
  Programme,
  Report,
  SiteSetting,
  Spending,
  Stat,
  Tier,
  Transparency,
}

/** One Payload instance per process; cached per request. */
export const getPayloadClient = cache(async () => getPayload({ config }))

/**
 * Who is previewing drafts in this request: Next Draft Mode is on (set by /next/preview) AND the visitor is
 * logged in to the admin. Returns their role, or null (= normal visitor, published content only).
 */
const previewRole = cache(async (): Promise<string | null> => {
  try {
    if (!(await draftMode()).isEnabled) return null
    const { user } = await (await getPayloadClient()).auth({ headers: await headers() })
    if (!user) return null
    return ((user as { role?: string | null }).role ?? '') || 'unknown'
  } catch {
    return null
  }
})

/** Draft mode with any logged-in admin user (Penulis included): the preview bar and refresh-on-save run. */
export const inPreview = cache(async (): Promise<boolean> => (await previewRole()) !== null)

/**
 * Draft preview of everything (globals, menu, Kempen, Halaman): Editor, Admin and Super Admin only.
 * Penulis may only preview Berita (role matrix in BUILD-NOTES §1), so for them the rest stays published.
 */
export const isPreview = cache(async (): Promise<boolean> => {
  const r = await previewRole()
  return r === 'super-admin' || r === 'admin' || r === 'editor'
})

/* ---------- globals (depth 1: uploads come back as populated Media objects) ----------
 * Globals have drafts + autosave. The main row is the published copy; `draft: true` returns the latest draft. */
type GlobalSlug = 'site-settings' | 'navigation'
const readGlobal = async <T,>(slug: GlobalSlug, depth: number): Promise<T> =>
  (await (await getPayloadClient()).findGlobal({ slug, depth, draft: await isPreview() })) as T

export const getSettings = cache(async (): Promise<SiteSetting> => readGlobal('site-settings', 1))
// The old content globals (home-page, stats, donation, programmes, penaung-page, transparency, ajk-page) are no longer
// read by the site: their text lives in the system pages' blocks (BUILD-NOTES §14.5). Only the mappers read them.
/** Header + footer menu. depth 1: linked pages/campaigns come back with slug and _status. */
export const getNavigation = cache(async (): Promise<Navigation> => readGlobal('navigation', 1))

/* ---------- collections ---------- */

/** Islamic Centres in the admin's drag-and-drop order. */
export const getCentres = cache(async (): Promise<Centre[]> => {
  const r = await (await getPayloadClient()).find({ collection: 'centres', sort: '_order', limit: 100, depth: 0, pagination: false })
  return r.docs
})

/** Spending rows sorted by year ascending. */
export const getSpending = cache(async (): Promise<Spending[]> => {
  const r = await (await getPayloadClient()).find({ collection: 'spending', sort: 'year', limit: 100, depth: 0, pagination: false })
  return r.docs
})

/** Published news, newest first. `limit` 0/undefined = all. `image` is populated Media. */
export const getPublishedNews = cache(async (limit?: number): Promise<News[]> => {
  const r = await (await getPayloadClient()).find({
    collection: 'news',
    where: { _status: { equals: 'published' } },
    sort: '-date',
    depth: 1,
    draft: false,
    limit: limit && limit > 0 ? limit : 200,
    pagination: false,
    overrideAccess: false,
  })
  return r.docs
})

/**
 * One document by slug from a collection with drafts: published only, or (draft preview) the latest draft,
 * including documents that were never published.
 */
async function bySlug<C extends 'news' | 'campaigns' | 'pages'>(collection: C, slug: string, depth: number) {
  // Every admin role may preview Berita drafts; Kempen and Halaman drafts are for Editor and Super Admin only.
  const preview = collection === 'news' ? await inPreview() : await isPreview()
  const r = await (await getPayloadClient()).find({
    collection,
    where: preview ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    depth,
    draft: preview,
    limit: 1,
    pagination: false,
    overrideAccess: preview,
    joins: false as never, // the site never shows the Kempen payment list (generic C needs the cast)
  })
  return r.docs[0] ?? null
}

/** One published news item by slug, or null (drafts too in draft preview). */
export const getNewsBySlug = cache(async (slug: string): Promise<News | null> => bySlug('news', slug, 1))

/** One published news item by its old static-site id (berita.html?id=n1), or null. */
export const getNewsByLegacyId = cache(async (legacyId: string): Promise<News | null> => {
  const r = await (await getPayloadClient()).find({
    collection: 'news',
    where: { and: [{ legacy_id: { equals: legacyId } }, { _status: { equals: 'published' } }] },
    depth: 1,
    draft: false,
    limit: 1,
    overrideAccess: false,
  })
  return r.docs[0] ?? null
})

/* ---------- campaigns (Kempen) ---------- */

/** Today in Malaysia as YYYY-MM-DD. */
const todayKL = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date())

/** A campaign is over when marked Tamat, or when its end date (Malaysia time) has passed. */
export function campaignEnded(c: Pick<Campaign, 'status' | 'end_date'>): boolean {
  if (c.status === 'Tamat') return true
  if (!c.end_date) return false
  const end = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date(c.end_date))
  return end < todayKL()
}

/** All published campaigns in the admin's drag order (`_order`). `cover` is populated Media. */
export const getCampaigns = cache(async (): Promise<Campaign[]> => {
  const r = await (await getPayloadClient()).find({
    collection: 'campaigns',
    where: { _status: { equals: 'published' } },
    sort: '_order',
    depth: 1,
    draft: false,
    limit: 100,
    pagination: false,
    overrideAccess: false,
    joins: false,
  })
  return r.docs
})

/** Published, not ended campaigns in drag order. */
export const getActiveCampaigns = cache(async (): Promise<Campaign[]> => (await getCampaigns()).filter((c) => !campaignEnded(c)))

/** Home "Kempen semasa": active campaigns ticked "Papar di laman utama", at most 3. */
export const getHomeCampaigns = cache(async (): Promise<Campaign[]> =>
  (await getActiveCampaigns()).filter((c) => c.show_on_home).slice(0, 3),
)

/** One campaign by slug (published; or the latest draft in draft preview). */
export const getCampaignBySlug = cache(async (slug: string): Promise<Campaign | null> => bySlug('campaigns', slug, 1))

/* ---------- pages (page builder) ---------- */

/** One CMS page by slug. depth 2: block images, and the cover of a campaign picked in a "Kempen" block. */
export const getPageBySlug = cache(async (slug: string): Promise<Page | null> => bySlug('pages', slug, 2))

/**
 * One system page doc (home, penaung, ketelusan, ajk, berita; BUILD-NOTES §14) by its fixed slug: published, or the
 * latest draft in draft preview. null when it does not exist yet (before `pnpm migrate:blocks`), or on a DB whose schema
 * has no system pages yet; the route then answers 404 (missingSystemPage).
 */
export const getSystemPage = cache(async (key: SystemKey): Promise<Page | null> => {
  try {
    const p = await bySlug('pages', SYSTEM_PAGES[key].slug, 2)
    return p && p.system_key === key ? p : null
  } catch {
    return null
  }
})

export type ReportLink = Report & { url: string; download?: string }

/** Public reports in admin order, each with `url` ('#' when no PDF uploaded) and `download` (file name, only when a PDF exists). */
export const getReports = cache(async (): Promise<ReportLink[]> => {
  const r = await (await getPayloadClient()).find({
    collection: 'reports',
    where: { public: { equals: true } },
    sort: '_order',
    depth: 1,
    limit: 100,
    pagination: false,
  })
  return r.docs.map((d) => {
    const f = d.file && typeof d.file === 'object' ? d.file : null
    return { ...d, url: f?.url || '#', download: f?.url ? f.filename || undefined : undefined }
  })
})

/** Penaung tiers in the admin's drag-and-drop order (`_order`). First one is the highlighted (navy) tier. */
export const getTiers = cache(async (): Promise<Tier[]> => {
  const r = await (await getPayloadClient()).find({ collection: 'tiers', sort: '_order', limit: 50, depth: 0, pagination: false })
  return r.docs
})

/** Committee members in the admin's drag-and-drop order (`_order`); pass 'ajk' or 'penasihat' to filter. `photo` is populated Media. */
export const getCommittee = cache(async (group?: 'ajk' | 'penasihat'): Promise<Committee[]> => {
  const r = await (await getPayloadClient()).find({
    collection: 'committee',
    where: group ? { group: { equals: group } } : undefined,
    sort: '_order',
    depth: 1,
    limit: 100,
    pagination: false,
  })
  return r.docs
})

/* ---------- writes ---------- */

/** Default last #kat option when the penaung-form block's undecided_option is empty. */
export const UNDECIDED_TIER = 'Belum pasti, mahu taklimat dahulu'

/**
 * The "belum pasti" option(s) offered as the last #kat <option>: `undecided_option` of each "penaung-form" block on the
 * penaung system page (BUILD-NOTES §14, contract with the penaung blocks), else UNDECIDED_TIER.
 */
async function undecidedOptions(): Promise<string[]> {
  const page = await getSystemPage('penaung')
  if (page) {
    const fromBlocks = (page.layout ?? [])
      .filter((b) => (b.blockType as string) === 'penaung-form')
      .map((b) => ((b as { undecided_option?: string | null }).undecided_option || UNDECIDED_TIER))
    if (fromBlocks.length) return fromBlocks
  }
  return [UNDECIDED_TIER]
}

export type EnquiryInput = {
  name: string
  org?: string
  tel: string
  email: string
  tier?: string
  msg?: string
  pdpa_consent?: boolean
}

export type EnquiryResult = { ok: true; id: number | string } | { ok: false; errors: Partial<Record<keyof EnquiryInput, string>> }

/**
 * Validate and save a Penaung interest form submission (server only; bypasses collection access on purpose).
 * Validation mirrors site.js: name required, tel >= 9 digits, valid email, tier required, plus:
 * the tier must be one of the offered #kat options (a tier name or a penaung-form block's undecided_option),
 * and pdpa_consent must be true. Error messages are the ones in penaung.html (.err paragraphs).
 */
export async function createEnquiry(input: EnquiryInput): Promise<EnquiryResult> {
  const v = {
    name: String(input.name || '').trim().slice(0, 200),
    org: String(input.org || '').trim().slice(0, 200),
    tel: String(input.tel || '').trim().slice(0, 40),
    email: String(input.email || '').trim().slice(0, 200),
    tier: String(input.tier || '').trim().slice(0, 120),
    msg: String(input.msg || '').trim().slice(0, 5000),
    pdpa_consent: Boolean(input.pdpa_consent),
  }
  const errors: Partial<Record<keyof EnquiryInput, string>> = {}
  if (!v.name) errors.name = 'Sila isi nama anda.'
  if (v.tel.replace(/\D/g, '').length < 9) errors.tel = 'Sila isi no. telefon yang sah.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = 'Sila isi e-mel yang sah.'
  if (!v.tier) errors.tier = 'Sila pilih satu kategori.'
  else {
    // Only accept a category that is actually offered in the #kat <select>.
    const [tiers, undecided] = await Promise.all([getTiers(), undecidedOptions()])
    const allowed = new Set([...tiers.map((t) => t.name), ...undecided])
    if (!allowed.has(v.tier)) errors.tier = 'Sila pilih satu kategori.'
  }
  if (!v.pdpa_consent) errors.pdpa_consent = 'Sila tandakan persetujuan ini untuk meneruskan.'
  if (Object.keys(errors).length) return { ok: false, errors }
  const doc = await (await getPayloadClient()).create({
    collection: 'enquiries',
    data: { ...v, status: 'Baharu' },
    overrideAccess: true,
  })
  return { ok: true, id: doc.id }
}

/* ---------- campaign fundraising (BUILD-NOTES §15) ---------- */

export type Raised = { total: number; count: number }

/** BCL payments added up per campaign id, once per request (tiny table: one row per successful payment). */
const getBclTotals = cache(async (): Promise<Map<number, Raised>> => {
  const r = await (await getPayloadClient()).find({
    collection: 'bcl-payments',
    where: { campaign: { exists: true } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    select: { campaign: true, amount: true },
  })
  const m = new Map<number, Raised>()
  for (const d of r.docs) {
    const id = typeof d.campaign === 'object' && d.campaign ? d.campaign.id : d.campaign
    if (typeof id !== 'number') continue
    const cur = m.get(id) ?? { total: 0, count: 0 }
    cur.total += d.amount ?? 0
    cur.count += 1
    m.set(id, cur)
  }
  return m
})

/**
 * Money collected for one campaign. Online = BeriSalam's own sum of successful payments for the form (no webhook
 * needed); when BeriSalam cannot be reached, the webhook payments recorded here. The larger is used, so a delay on
 * either side never shows less. Target = "Sasaran" on the campaign, else the form's target in BeriSalam (0 = none).
 * count = webhook payments only.
 */
export async function getCampaignTotals(
  c: Pick<Campaign, 'id' | 'funding' | 'bcl_url'>,
): Promise<{ total: number; online: number; offline: number; target: number; count: number }> {
  const f = c.funding
  const form = await beriSalamFormFor(c.bcl_url)
  const target = (f?.target ?? 0) > 0 ? (f?.target as number) : (form?.target ?? 0)
  const bcl = (await getBclTotals()).get(c.id) ?? { total: 0, count: 0 }
  const online = Math.max(bcl.total, form?.raised ?? 0)
  const offline = f?.offline ?? 0
  const total = Math.round((offline + online) * 100) / 100
  return { total, online, offline, target, count: bcl.count }
}

/** Progress of one campaign, or null when it shows no progress bar (no target, or "Papar bar kemajuan" off). */
export async function getCampaignProgress(
  c: Pick<Campaign, 'id' | 'funding' | 'bcl_url'>,
): Promise<{ total: number; target: number; count: number; pct: number } | null> {
  if (c.funding?.show_progress === false) return null
  const { total, target, count } = await getCampaignTotals(c)
  if (target <= 0) return null
  return { total, target, count, pct: Math.min(100, Math.floor((total / target) * 100)) }
}
