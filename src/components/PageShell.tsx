import type { ReactNode } from 'react'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import { GiveBar } from './GiveBar'
import type { FooterQuote, PageKey } from './types'

/**
 * Full public page chrome, in source order:
 * skip link, mock bar, header, <main id="main">{children}</main>, footer, give bar, toast.
 * (html/head/body, fonts, CSS, motion.js and ui.js are in the (frontend) layout.)
 * `path`: this page's own path (CMS pages) for aria-current in the menu.
 * `giveHref`: where the phone give-bar "Sumbang" goes (default: the home #sumbang section).
 */
export function PageShell({
  current,
  footerQuote,
  path,
  giveHref,
  children,
}: {
  current: PageKey
  footerQuote?: FooterQuote | null
  path?: string
  giveHref?: string
  children: ReactNode
}) {
  return (
    <>
      <SiteHeader current={current} path={path} />
      <main id="main">{children}</main>
      <SiteFooter current={current} quote={footerQuote} />
      <GiveBar current={current} href={giveHref} />
    </>
  )
}
