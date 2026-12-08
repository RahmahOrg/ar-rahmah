/* Draft preview (Payload Live Preview + "Lihat di laman"). Server only.
 *
 * Admin preview links go through /next/preview?path=…&secret=…, which checks the secret and the logged-in
 * Payload user, turns on Next.js Draft Mode and redirects to the public page. While Draft Mode is on (and the
 * visitor is still logged in to the admin) the content helpers read the latest drafts. Everyone else sees
 * published content only. Same approach as Payload's website template.
 */
import { createHash } from 'crypto'
import { pagePath } from './system-pages'

/** PAYLOAD_PREVIEW_SECRET, or a value derived from PAYLOAD_SECRET (never the secret itself). */
export function previewSecret(): string {
  const own = process.env.PAYLOAD_PREVIEW_SECRET
  if (own) return own
  return createHash('sha256')
    .update(`ar-rahmah-preview:${process.env.PAYLOAD_SECRET || ''}`)
    .digest('hex')
    .slice(0, 32)
}

/** Only same-site absolute paths ("/x", not "//host" or "https://…").
 * Control characters and backslashes are refused anywhere: browsers drop tab/newline and read "\" as "/",
 * so "/\t/evil.com" or "/\\evil.com" would otherwise become "//evil.com" (open redirect). */
export const isSafePath = (p: string | null | undefined): p is string => {
  if (typeof p !== 'string' || !p.startsWith('/') || p.startsWith('//')) return false
  if (/[\u0000-\u001f\u007f\\]/.test(p)) return false
  try {
    return new URL(p, 'http://same.invalid').origin === 'http://same.invalid'
  } catch {
    return false
  }
}

/** Admin-side URL that opens `path` with drafts visible. */
export function previewURL(path: string): string {
  return `/next/preview?path=${encodeURIComponent(path)}&secret=${previewSecret()}`
}

/** Public page that shows each global (Live Preview and "Lihat di laman"). */
export const GLOBAL_PATHS: Record<string, string> = {
  'site-settings': '/',
  'home-page': '/',
  stats: '/#tentang',
  programmes: '/#program',
  donation: '/#sumbang',
  transparency: '/ketelusan',
  'penaung-page': '/penaung',
  'ajk-page': '/ajk',
  navigation: '/',
}

/** Collections with drafts + Live Preview, and the public path of one document (null until it has a slug). */
export const COLLECTION_PATHS: Record<string, (slug: string) => string> = {
  news: (s) => `/berita/${encodeURIComponent(s)}`,
  campaigns: (s) => `/kempen/${encodeURIComponent(s)}`,
  pages: (s) => pagePath(s), // system page "home" → "/"
}

export function publicPath(args: { collection?: string; global?: string; data?: Record<string, unknown> | null }): string | null {
  if (args.global) return GLOBAL_PATHS[args.global] ?? null
  if (args.collection) {
    const make = COLLECTION_PATHS[args.collection] as ((s: string) => string) | undefined
    const slug = args.data?.slug
    return make && typeof slug === 'string' && slug ? make(slug) : null
  }
  return null
}

export const LIVE_PREVIEW_BREAKPOINTS = [
  { label: 'Telefon', name: 'telefon', width: 390, height: 844 },
  { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
  { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
]
