/* The 5 core pages of the site, kept as "system pages" in the `pages` collection (BUILD-NOTES §14). Pure, client-safe.
 *
 * Each one is a normal page doc (blocks, drafts, live preview) with a fixed `system_key` and slug. They cannot be deleted
 * and their slug cannot change. Their URLs stay the static routes: home → "/", the others → "/<slug>".
 */

export const SYSTEM_KEYS = ['home', 'penaung', 'ketelusan', 'ajk', 'berita'] as const
export type SystemKey = (typeof SYSTEM_KEYS)[number]

export type SystemPageInfo = {
  key: SystemKey
  /** Fixed slug of the page doc. */
  slug: string
  /** Public URL. */
  path: string
  /** Title in the admin list "Halaman" (editable later). */
  title: string
  /** Fixed createdAt so the admin list (sorted by createdAt) shows the system pages first, in this order. */
  createdAt: string
}

export const SYSTEM_PAGES: Record<SystemKey, SystemPageInfo> = {
  home: { key: 'home', slug: 'home', path: '/', title: 'Laman Utama', createdAt: '2013-03-14T00:00:01.000Z' },
  penaung: { key: 'penaung', slug: 'penaung', path: '/penaung', title: 'Penaung Dakwah', createdAt: '2013-03-14T00:00:02.000Z' },
  ketelusan: { key: 'ketelusan', slug: 'ketelusan', path: '/ketelusan', title: 'Ketelusan', createdAt: '2013-03-14T00:00:03.000Z' },
  ajk: { key: 'ajk', slug: 'ajk', path: '/ajk', title: 'AJK & Penasihat', createdAt: '2013-03-14T00:00:04.000Z' },
  berita: { key: 'berita', slug: 'berita', path: '/berita', title: 'Berita', createdAt: '2013-03-14T00:00:05.000Z' },
}

export const isSystemKey = (v: unknown): v is SystemKey => typeof v === 'string' && (SYSTEM_KEYS as readonly string[]).includes(v)

/** Fixed slug of a system page doc, or undefined for a normal page. */
export const systemSlug = (key: unknown): string | undefined => (isSystemKey(key) ? SYSTEM_PAGES[key].slug : undefined)

/** Public path of a page doc by slug: the home system page lives at "/", every other page at "/<slug>". */
export const pagePath = (slug: string): string => (slug === SYSTEM_PAGES.home.slug ? '/' : `/${encodeURIComponent(slug)}`)
