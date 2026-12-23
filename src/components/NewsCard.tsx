import type { News } from '@/payload-types'
import { fmtDate, img, imgFit, isoDay, srcSet } from '@/lib/format'

export const newsHref = (n: Pick<News, 'slug' | 'id'>) => `/berita/${encodeURIComponent(n.slug || String(n.id))}`

/**
 * <img sizes> for a card: the lead card is ~7/12 of the container (about 750px at 1440),
 * the others ~2/5 of 5/12; below 60rem every card is full width (or 82% in the home rail).
 */
const LEAD_SIZES = '(max-width: 60rem) 100vw, 760px'
const CARD_SIZES = '(max-width: 60rem) 100vw, 320px'

/**
 * One news card (<article>) as site.js card(). Image falls back to /assets/pelajar.jpg.
 * The static site served the original file; here src is the large copy (or the original)
 * and srcset adds the 800w card copy so small screens still get a light file.
 */
export function NewsCard({ news, lead = false }: { news: News; lead?: boolean }) {
  const href = newsHref(news)
  const pic = img(news.image, 'large')
  const set = srcSet(news.image)
  return (
    <article>
      <a href={href}>
        <img
          {...imgFit(pic)}
          src={pic?.src || '/assets/pelajar.jpg'}
          srcSet={pic ? set : undefined}
          sizes={pic && set ? (lead ? LEAD_SIZES : CARD_SIZES) : undefined}
          alt=""
          loading="lazy"
        />
      </a>
      <p className="meta">
        <time dateTime={isoDay(news.date)}>{fmtDate(news.date)}</time>
        <span>{news.category}</span>
      </p>
      <h3>
        <a href={href}>{news.title}</a>
      </h3>
      <p>{news.summary}</p>
    </article>
  )
}

/**
 * The news grid wrapper: <div class={className} id="news" data-stagger> with cards,
 * or <p class="fine">Tiada berita lagi.</p> when empty.
 * Home: className="news news--home news--rail". /berita: className="news news--home" (default).
 */
export function NewsList({ news, className = 'news news--home' }: { news: News[]; className?: string }) {
  return (
    <div className={className} id="news" data-stagger>
      {news.length ? news.map((n, i) => <NewsCard key={n.id} news={n} lead={i === 0} />) : <p className="fine">Tiada berita lagi.</p>}
    </div>
  )
}
