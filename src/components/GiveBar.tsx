import { homeAnchor, type PageKey } from './types'

/** Phone-only sticky donate bar (+ the toast region ui.js writes into). ui.js hides the bar while .hero/.poster .actions are on screen. */
export function GiveBar({ current, href }: { current: PageKey; href?: string }) {
  return (
    <>
      <div className="give-bar">
        <a className="btn btn-gold" href={href || homeAnchor(current, 'sumbang')}>
          Sumbang
        </a>
        <a className="btn btn-line" href="/penaung">
          Penaung Dakwah
        </a>
      </div>
      <div className="toast" role="status" aria-live="polite"></div>
    </>
  )
}
