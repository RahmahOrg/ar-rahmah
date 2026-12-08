import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RichText, LinkJSXConverter, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { PageShell, newsHref } from '@/components'
import { getNewsBySlug } from '@/lib/content'
import { fmtDate, img, isoDay } from '@/lib/format'
import { SITE_NAME } from '../legacy'
import { siteBase } from '../meta'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

const load = async (params: Props['params']) => {
  const { slug } = await params
  return getNewsBySlug(decodeURIComponent(slug))
}

/** Internal links inside the article body: news goes to /berita/<slug>, anything else to "#". */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc
      if (doc?.relationTo === 'news' && doc.value && typeof doc.value === 'object') {
        const v = doc.value as { id: number; slug?: string | null }
        return newsHref({ id: v.id, slug: v.slug ?? null })
      }
      return '#'
    },
  }),
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = await load(params)
  if (!n) return { title: `Berita tidak dijumpai · ${SITE_NAME}` }
  const title = `${n.title} · ${SITE_NAME}`
  const description = n.summary || 'Berita dan aktiviti terkini Pertubuhan Ar Rahmah Malaysia di Utara Thailand.'
  const pic = img(n.image, 'large')
  const url = newsHref(n)
  return {
    metadataBase: await siteBase(),
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      locale: 'ms_MY',
      siteName: 'Pertubuhan Ar Rahmah Malaysia',
      title: n.title,
      description,
      url,
      publishedTime: n.date,
      authors: n.author ? [n.author] : undefined,
      section: n.category,
      images: [pic ? { url: pic.src, width: pic.width, height: pic.height, alt: pic.alt } : { url: '/assets/pelajar.jpg' }],
    },
    twitter: { card: 'summary_large_image', title: n.title, description },
  }
}

export default async function BeritaArticlePage({ params }: Props) {
  const n = await load(params)
  if (!n) notFound()
  const pic = img(n.image, 'large')

  return (
    <PageShell current="berita">
      <section className="section article-wrap">
        <div className="container">
          <article className="article" id="article">
            <h1>{n.title}</h1>
            <p className="art-meta">
              <time dateTime={isoDay(n.date)}>{fmtDate(n.date)}</time>
              <span>{n.category}</span>
              {n.author ? <span>{n.author}</span> : null}
            </p>
            {/* alt="" as in the source: the image sits under the h1 and its alt usually repeats the title. */}
            {pic ? <img className="art-img" src={pic.src} alt="" width={pic.width} height={pic.height} /> : null}
            <div className="art-body">
              {n.body ? <RichText data={n.body as Parameters<typeof RichText>[0]['data']} converters={converters} disableContainer /> : null}
            </div>
            <p>
              <a className="btn btn-line" href="/berita">
                Semua berita
              </a>
            </p>
          </article>
        </div>
      </section>
    </PageShell>
  )
}
