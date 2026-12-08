/* Resolve a CMS link (see src/fields/link.ts) to an href. Pure, client-safe. */
import type { PageKey } from '@/components/types'
import { pagePath } from './system-pages'

type Rel = number | { slug?: string | null; _status?: string | null } | null | undefined

export type CmsLink = {
  link_type?: string | null
  page?: Rel
  campaign?: Rel
  url?: string | null
  home_anchor?: string | null
}

export type LinkContext = {
  current: PageKey
  facebook?: string | null
  tiktok?: string | null
  /** Draft preview: links to unpublished pages/campaigns are kept. */
  preview?: boolean
}

const relSlug = (r: Rel, preview?: boolean): string | null => {
  if (!r || typeof r !== 'object' || !r.slug) return null
  if (!preview && r._status && r._status !== 'published') return null
  return r.slug
}

/** href for a link, or null when it points at nothing (empty URL, unpublished page…). */
export function resolveHref(link: CmsLink | null | undefined, ctx: LinkContext): string | null {
  if (!link) return null
  const anchor = link.home_anchor?.trim().replace(/^#/, '')
  if (anchor && ctx.current === 'home') return `#${anchor}`
  switch (link.link_type) {
    case 'page': {
      const s = relSlug(link.page, ctx.preview)
      return s ? pagePath(s) : null
    }
    case 'campaign': {
      const s = relSlug(link.campaign, ctx.preview)
      return s ? `/kempen/${s}` : null
    }
    case 'kempen':
      return '/kempen'
    case 'berita':
      return '/berita'
    case 'facebook':
      return ctx.facebook || '#'
    case 'tiktok':
      return ctx.tiktok || '#'
    default: {
      const u = link.url?.trim()
      if (!u) return null
      // Home sections: "/#program" is "#program" on the home page itself (smooth scroll, no reload).
      if (ctx.current === 'home' && u.startsWith('/#')) return u.slice(1)
      return u
    }
  }
}

/** Path of the page being rendered, for aria-current. */
const PAGE_PATHS: Partial<Record<PageKey, string>> = {
  ketelusan: '/ketelusan',
  berita: '/berita',
  penaung: '/penaung',
  ajk: '/ajk',
  kempen: '/kempen',
}

/** True when href is the page being shown (no anchors; never on the home page, as in the static site). */
export function isCurrentHref(href: string | null, current: PageKey, path?: string | null): boolean {
  if (!href || current === 'home' || href.includes('#') || !href.startsWith('/')) return false
  const here = path || PAGE_PATHS[current]
  return Boolean(here) && href.replace(/\/$/, '') === here
}
