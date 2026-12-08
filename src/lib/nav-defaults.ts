/* The menu as it was hard-coded before the "Menu laman web" global existed (+ "Kempen" after "Berita" in the header
 * and after "Program" in the footer).
 * Used by the seed, and by SiteHeader/SiteFooter as a fallback while the global is still empty. Pure. */
import type { CmsLink } from './links'

export type NavLink = CmsLink & { label: string }
export type NavItem = NavLink & { children?: NavLink[] | null }
export type FooterGroup = { title: string; links?: NavLink[] | null }

const custom = (label: string, url: string, extra: Partial<NavLink> = {}): NavLink => ({ label, link_type: 'custom', url, ...extra })

export const DEFAULT_HEADER: NavItem[] = [
  { ...custom('Tentang', '/#tentang'), children: [custom('Tentang kami', '/#tentang'), custom('AJK & Penasihat', '/ajk')] },
  custom('Program', '/#program'),
  custom('Islamic Centre', '/#centre'),
  custom('Ketelusan', '/ketelusan', { home_anchor: 'ketelusan' }),
  { label: 'Berita', link_type: 'berita' },
  { label: 'Kempen', link_type: 'kempen' },
  custom('Penaung Dakwah', '/penaung'),
]

export const DEFAULT_FOOTER: FooterGroup[] = [
  {
    title: 'Laman',
    links: [
      custom('Tentang', '/#tentang'),
      custom('AJK & Penasihat', '/ajk'),
      custom('Program', '/#program'),
      { label: 'Kempen', link_type: 'kempen' },
      custom('Penaung Dakwah', '/penaung'),
      custom('Laporan', '/ketelusan#laporan', { home_anchor: 'ketelusan' }),
      { label: 'Facebook', link_type: 'facebook' },
      { label: 'TikTok', link_type: 'tiktok' },
    ],
  },
]
