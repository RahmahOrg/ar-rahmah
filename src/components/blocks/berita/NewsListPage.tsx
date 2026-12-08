import { NewsList } from '@/components'
import { getPublishedNews } from '@/lib/content'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "berita-list" (Senarai semua berita): same markup as the old /berita route.
 * - div#news-list-wrap (fixed id, used by ui.js) > page-head band (h1 when first) + section with every published news card.
 * - section.article-wrap > article#article: "Berita tidak dijumpai" only when the route passes an unknown ?id=
 *   (known ids are redirected to /berita/<slug> by the route before rendering).
 * The block's anchor (optional, none by default) goes on the list section.
 */
export async function BeritaList({ block: b, ctx }: BlockProps<BlockOf<'berita-list'>>) {
  const news = await getPublishedNews()
  const H = ctx.first ? 'h1' : 'h2'
  const raw = ctx.searchParams?.id
  const missingId = (Array.isArray(raw) ? raw[0] : raw)?.trim()

  return (
    <>
      <div id="news-list-wrap">
        <section className="page-head band-ink">
          <div className="container">
            <H>{b.heading || 'Dari lapangan'}</H>
          </div>
        </section>
        <section id={ctx.id} className="section">
          <div className="container">
            <NewsList news={news} />
          </div>
        </section>
      </div>
      <section className="section article-wrap">
        <div className="container">
          <article className="article" id="article">
            {missingId ? (
              <>
                <h1>Berita tidak dijumpai</h1>
                <p>Berita ini mungkin telah dipadam atau belum diterbitkan.</p>
              </>
            ) : null}
          </article>
        </div>
      </section>
    </>
  )
}
