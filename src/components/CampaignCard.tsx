import type { Campaign } from '@/payload-types'
import { img, imgFit, srcSet } from '@/lib/format'
import { CampaignProgress } from './CampaignProgress'

export const campaignHref = (c: Pick<Campaign, 'slug' | 'id'>) => `/kempen/${encodeURIComponent(c.slug || String(c.id))}`

const CARD_SIZES = '(max-width: 60rem) 100vw, 420px'

/** First "facts" value worth showing on a card (e.g. the location). */
const firstFact = (c: Campaign) => c.facts?.find((f) => f.value)?.value

/**
 * One campaign card: the news-card look (image 3:2, meta line, title, one-line summary) plus a "Lihat kempen" link.
 * Used on /kempen, "Kempen lain", the home "Kempen semasa" band and the page-builder "Kempen" block.
 */
export function CampaignCard({ campaign: c, ended = false }: { campaign: Campaign; ended?: boolean }) {
  const href = campaignHref(c)
  const pic = img(c.cover, 'large')
  const set = srcSet(c.cover)
  const fact = firstFact(c)
  return (
    <article className="kempen-card">
      <a href={href} tabIndex={-1} aria-hidden="true">
        <img {...imgFit(pic)} src={pic?.src || '/assets/pelajar.jpg'} srcSet={pic ? set : undefined} sizes={pic && set ? CARD_SIZES : undefined} alt="" loading="lazy" />
      </a>
      <p className="meta">
        <span className={ended ? 'kempen-status is-ended' : 'kempen-status'}>{ended ? 'Tamat' : 'Aktif'}</span>
        {fact ? <span>{fact}</span> : null}
      </p>
      <h3>
        <a href={href}>{c.title}</a>
      </h3>
      {c.summary ? <p className="kempen-sum">{c.summary}</p> : null}
      {ended ? null : <CampaignProgress campaign={c} compact />}
      <p className="kempen-more">
        <a className="textlink" href={href}>
          Lihat kempen
          <span className="visually-hidden">: {c.title}</span>
        </a>
      </p>
    </article>
  )
}

/** A grid of campaign cards (`.news.news--grid.kempen-grid`, data-stagger). */
export function CampaignGrid({ campaigns, ended = false, className = '' }: { campaigns: Campaign[]; ended?: boolean; className?: string }) {
  return (
    <div className={`news news--grid kempen-grid ${className}`.trim()} data-stagger>
      {campaigns.map((c) => (
        <CampaignCard key={c.id} campaign={c} ended={ended} />
      ))}
    </div>
  )
}
