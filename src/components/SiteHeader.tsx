import { getNavigation, getSettings, isPreview } from '@/lib/content'
import { isCurrentHref, resolveHref, type LinkContext } from '@/lib/links'
import { DEFAULT_HEADER, type NavItem } from '@/lib/nav-defaults'
import { homeAnchor, type PageKey } from './types'

const Chev = () => (
  <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

/**
 * Skip link + optional "Draf mockup" bar + sticky header with nav. Markup = source site-head.
 * Menu items come from the "Menu laman web" global (Tetapan); the gold Sumbang button is fixed.
 * `path` = this page's path for aria-current on CMS pages (e.g. "/hubungi").
 */
export async function SiteHeader({ current, path }: { current: PageKey; path?: string }) {
  const [s, nav, preview] = await Promise.all([getSettings(), getNavigation(), isPreview()])
  const ctx: LinkContext = { current, facebook: s.facebook, tiktok: s.tiktok, preview }
  // Year from site-settings.founded ("14 Mac 2013" -> "2013"); 2013 as in the static header when empty.
  const foundedYear = /\d{4}/.exec(s.founded || '')?.[0] || '2013'
  const items = ((nav.header?.length ? nav.header : DEFAULT_HEADER) as NavItem[])
    .map((it) => ({
      label: it.label,
      href: resolveHref(it, ctx),
      children: (it.children ?? []).map((c) => ({ label: c.label, href: resolveHref(c, ctx) })).filter((c) => c.href),
    }))
    .filter((it) => it.href || it.children.length)
  const isCur = (href: string | null) => isCurrentHref(href, current, path)

  return (
    <>
      <a className="skip" href="#main">
        Langkau ke kandungan
      </a>
      {s.show_mock_bar !== false && (
        <p className="mock-bar">
          <b>Draf mockup.</b> Kandungan diurus dari <a href="/admin">CMS admin</a>.
        </p>
      )}
      <header className="site-head">
        <div className="container">
          <a className="brand" href="/">
            <img src="/assets/logo.png" alt="Logo Ar Rahmah Malaysia" width={31} height={44} />
            <span>
              Ar Rahmah Malaysia<small>{`Pertubuhan sejak ${foundedYear}`}</small>
            </span>
          </a>
          <button className="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Buka menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          <nav className="nav" id="nav" aria-label="Utama">
            {items.map((it, i) =>
              it.children.length ? (
                <div key={i} className={isCur(it.href) || it.children.some((c) => isCur(c.href)) ? 'nav-drop is-current' : 'nav-drop'}>
                  <a href={it.href || it.children[0].href || '#'} className="drop-trigger">
                    {it.label}
                    <Chev />
                  </a>
                  <div className="drop-menu">
                    {it.children.map((c, k) => (
                      <a key={k} href={c.href!}>
                        {c.label}
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <a key={i} href={it.href!} {...(isCur(it.href) ? { 'aria-current': 'page' as const } : {})}>
                  {it.label}
                </a>
              ),
            )}
            <a className="btn btn-gold" href={homeAnchor(current, 'sumbang')}>
              Sumbang
            </a>
          </nav>
        </div>
      </header>
    </>
  )
}
