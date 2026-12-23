/* Pure formatting helpers. Safe in server and client components. They reproduce cms.js / site.js output. */
import type { Media } from '@/payload-types'

const MONTHS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']
const TZ = 'Asia/Kuala_Lumpur'

/** 461722.45 -> "RM461,722.45" (site.js fmtRM) */
export function fmtRM(n: number | string | null | undefined): string {
  return 'RM' + Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** 100000 -> "RM100,000" (tier amounts, no decimals) */
export function fmtRMWhole(n: number | string | null | undefined): string {
  return 'RM' + Number(n || 0).toLocaleString('en-MY')
}

/** 461722.45 -> "462k", 1000000 -> "1j" (cms.js short) */
export function shortRM(n: number | string | null | undefined): string {
  const v = Number(n || 0)
  return v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'j' : Math.round(v / 1000) + 'k'
}

/** ISO date/datetime -> "2025-06-08" in Malaysia time (for <time datetime>). */
export function isoDay(iso: string | null | undefined): string {
  if (!iso) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  const d = new Date(iso)
  if (isNaN(d.getTime())) return String(iso)
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}

/** ISO date -> "8 Jun 2025" style Malay date: "8 Jun 2025" / "15 Mac 2025" (cms.js date) */
export function fmtDate(iso: string | null | undefined): string {
  const day = isoDay(iso)
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day)
  return m ? +m[3] + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : day
}

/** "+6012 475 8876" -> "tel:+60124758876" */
export function telHref(p: string | null | undefined): string {
  return 'tel:' + String(p || '').replace(/[^\d+]/g, '')
}

/** "5520 3110 4857" -> "552031104857" (value for data-copy) */
export function digits(s: string | null | undefined): string {
  return String(s || '').replace(/\D/g, '')
}

/** WhatsApp link like site.js data-wa. */
export function waHref(number: string | null | undefined, text?: string | null): string {
  const t = text || 'Assalamualaikum, saya telah menyumbang kepada Ar Rahmah Malaysia.'
  return 'https://wa.me/' + digits(number) + '?text=' + encodeURIComponent(t)
}

/** Split plain text on blank lines into paragraphs (cms.js paras, without HTML). */
export function paragraphs(t: string | null | undefined): string[] {
  return String(t || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

const TITLES = new Set(['datuk', 'dato', "dato'", 'dato’', 'dr', 'dr.', 'ir', 'ir.', 'prof', 'prof.', 'tan', 'sri', 'haji', 'hj', 'hj.', 'ustaz', 'tuan'])
const LINKS = new Set(['bin', 'binti', 'bt', 'bt.', 'b.', 'a/l', 'a/p'])
/** "Datuk Abd Rasyid bin Idris" -> "AR"; "Mansor bin Abdullah" -> "MA" (photo fallback on /ajk). */
export function initials(name: string | null | undefined): string {
  const words = String(name || '')
    .split(/\s+/)
    .filter(Boolean)
  const core = words.filter((w, i) => !(i < 2 && TITLES.has(w.toLowerCase())))
  return core
    .filter((w) => !LINKS.has(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

/**
 * `fit`: how the picture sits in a cropped frame (spread it on the <img>: `<img {...imgFit(pic)} />`).
 * - `--fx` / `--fy`: the focal point the admin chose in Gambar › Sunting gambar › Titik fokus (only when moved
 *   off the default 50/50), read by the frame rules in style.css as `object-position` and zoom origin.
 */
export type ImgFit = { style?: Record<string, string> }
export type Img = { src: string; alt: string; width?: number; height?: number; fit?: ImgFit }

function fitOf(m: Media): ImgFit | undefined {
  const fit: ImgFit = {}
  const fx = m.focalX, fy = m.focalY
  if (typeof fx === 'number' && typeof fy === 'number' && (Math.round(fx) !== 50 || Math.round(fy) !== 50)) {
    const c = (n: number) => `${Math.min(100, Math.max(0, Math.round(n)))}%`
    fit.style = { '--fx': c(fx), '--fy': c(fy) }
  }
  return fit.style ? fit : undefined
}

/** Props for an <img> from `img()`: the focal point (see ImgFit). Empty for fallbacks. */
export function imgFit(pic: Img | null | undefined): ImgFit {
  return pic?.fit ?? {}
}
export type ImageSize = 'thumb' | 'card' | 'large'

/**
 * Resolve an upload field (populated Media, id, or null) to a plain <img> source.
 * Uses the requested size when Payload generated it, otherwise the original.
 * Returns null when there is no image.
 */
export function img(m: Media | number | null | undefined, size?: ImageSize): Img | null {
  if (!m || typeof m !== 'object') return null
  const s = size ? m.sizes?.[size] : undefined
  const fit = fitOf(m)
  if (s?.url) return { src: s.url, alt: m.alt || '', width: s.width ?? undefined, height: s.height ?? undefined, fit }
  if (!m.url) return null
  return { src: m.url, alt: m.alt || '', width: m.width ?? undefined, height: m.height ?? undefined, fit }
}

/**
 * srcset for an upload: the generated 'card' and 'large' copies plus the original, each with its width.
 * Payload skips a size when the original is smaller, so the original then serves the high-res slot.
 * Returns undefined when there is no image or only one candidate.
 */
export function srcSet(m: Media | number | null | undefined): string | undefined {
  if (!m || typeof m !== 'object') return undefined
  const seen = new Map<number, string>()
  const add = (url?: string | null, w?: number | null) => {
    if (url && w && !seen.has(w)) seen.set(w, url)
  }
  add(m.sizes?.card?.url, m.sizes?.card?.width)
  add(m.sizes?.large?.url, m.sizes?.large?.width)
  add(m.url, m.width)
  if (seen.size < 2) return undefined
  return [...seen.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([w, url]) => `${url} ${w}w`)
    .join(', ')
}
