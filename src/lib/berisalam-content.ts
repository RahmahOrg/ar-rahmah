/* Campaign content from BeriSalam (server only). BUILD-NOTES §18.
 *
 * Besides the form link and the live totals, the sync copies the form's description, picture and end date:
 * - description -> "Ringkasan" (plain text) and "Kisah kempen" (rich text);
 * - picture     -> "Gambar utama" (copied into Gambar / media);
 * - end date    -> "Tarikh tutup".
 * Rule: BeriSalam only fills a field while it is EMPTY on the website, so what the admin writes in the CMS
 * always stays. The hidden `berisalam_src` field remembers what was copied last, so a field the admin cleared
 * on purpose is not filled again with the same BeriSalam content (only when BeriSalam's content changes).
 * The end date is the exception: it follows BeriSalam (an end date the admin set by hand is never cleared).
 */
import { createHash } from 'node:crypto'
import type { Payload } from 'payload'
import type { BeriSalamForm } from './berisalam'

/** What the sync copied last time, per campaign. */
export type BeriSalamSrc = { desc?: string; cover?: string; end?: string }

export type ContentRow = {
  summary?: string | null
  body?: unknown
  cover?: unknown
  end_date?: string | null
  berisalam_src?: unknown
}

const IMAGE_MAX_BYTES = 8 * 1024 * 1024
const IMAGE_TIMEOUT_MS = 15000

const hash = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 16)

const srcOf = (v: unknown): BeriSalamSrc => (v && typeof v === 'object' && !Array.isArray(v) ? (v as BeriSalamSrc) : {})

/** True when a rich text value has no words in it (null, or only empty paragraphs). */
export function richTextIsEmpty(v: unknown): boolean {
  const text = (n: unknown): string => {
    if (!n || typeof n !== 'object') return ''
    const o = n as { text?: unknown; children?: unknown; type?: unknown }
    if (typeof o.text === 'string') return o.text
    if (o.type === 'upload' || o.type === 'relationship' || o.type === 'block') return 'x'
    return Array.isArray(o.children) ? o.children.map(text).join('') : ''
  }
  const root = (v as { root?: unknown } | null)?.root
  return !root || !text(root).trim()
}

/** Malaysia date (YYYY-MM-DD) of a stored date, or ''. */
const klDate = (v: string | null | undefined) =>
  v ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date(v)) : ''

/** BeriSalam's last day as a stored date: midday in Malaysia, so it reads as the same day everywhere. */
const endDateValue = (d: string) => new Date(`${d}T12:00:00+08:00`).toISOString()

/** BeriSalam's description HTML -> Lexical rich text for "Kisah kempen", or null when there is no text. */
export async function htmlToStory(payload: Payload, html: string): Promise<Record<string, unknown> | null> {
  if (!html.replace(/<[^>]*>|&nbsp;|\s/g, '')) return null
  const [{ convertHTMLToLexical, editorConfigFactory }, { JSDOM }] = await Promise.all([
    import('@payloadcms/richtext-lexical'),
    import('jsdom'),
  ])
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const story = convertHTMLToLexical({ editorConfig, html, JSDOM }) as unknown as Record<string, unknown>
  return richTextIsEmpty(story) ? null : story
}

/** Copy BeriSalam's picture into Gambar. Returns the new media id, or null (bad link, not an image, too big). */
export async function importCover(payload: Payload, url: string, alt: string): Promise<number | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS), cache: 'no-store' })
    const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    if (!res.ok || !type.startsWith('image/') || type === 'image/svg+xml') return null
    if (Number(res.headers.get('content-length') || 0) > IMAGE_MAX_BYTES) return null
    const data = Buffer.from(await res.arrayBuffer())
    if (!data.length || data.length > IMAGE_MAX_BYTES) return null
    const base = (new URL(url).pathname.split('/').pop() || 'berisalam').replace(/[^\w.-]+/g, '-').slice(-80)
    const ext = type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg'
    const name = /\.[a-z0-9]{2,5}$/i.test(base) ? base : `${base}.${ext}`
    const doc = await payload.create({
      collection: 'media',
      overrideAccess: true,
      data: { alt: alt.slice(0, 200) || 'Gambar kempen' },
      file: { data, mimetype: type, name: `berisalam-${name}`, size: data.length },
    })
    return doc.id as number
  } catch (e) {
    payload.logger.warn({ msg: 'BeriSalam: picture not copied', url, err: e instanceof Error ? e.message : String(e) })
    return null
  }
}

/**
 * The fields to write so a campaign shows the form's content, following the rule at the top of this file.
 * Returns {} when nothing needs to change. Pass `{}` as `row` for a new campaign.
 */
export async function contentFor(payload: Payload, row: ContentRow, form: BeriSalamForm): Promise<Record<string, unknown>> {
  const src = srcOf(row.berisalam_src)
  const next: BeriSalamSrc = { ...src }
  const data: Record<string, unknown> = {}

  // Description -> summary + story (only into empty fields, and only when BeriSalam's text is new to us).
  const desc = form.descriptionHtml ? hash(form.descriptionHtml) : ''
  if (desc && desc !== src.desc) {
    if (!row.summary?.trim() && form.description) data.summary = form.description
    if (richTextIsEmpty(row.body)) {
      const story = await htmlToStory(payload, form.descriptionHtml)
      if (story) data.body = story
    }
    // Remember it even when every field was already filled, so a later "clear" by the admin sticks.
    next.desc = desc
  }

  // Picture -> cover (only when there is none, and only a picture we have not copied before).
  if (form.image && form.image !== src.cover && !row.cover) {
    const id = await importCover(payload, form.image, form.title)
    if (id) {
      data.cover = id
      next.cover = form.image
    }
  }

  // End date follows BeriSalam. When BeriSalam drops it, clear only the date BeriSalam gave.
  const current = klDate(row.end_date)
  if (form.endDate) {
    if (current !== form.endDate) data.end_date = endDateValue(form.endDate)
    next.end = form.endDate
  } else if (src.end) {
    if (current === src.end) data.end_date = null
    delete next.end
  }

  if (JSON.stringify(next) !== JSON.stringify(src)) data.berisalam_src = next
  return data
}
