import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { PageShell } from '@/components'
import { RenderBlocks, visibleBlocks, type LayoutBlock } from '@/components/RenderBlocks'
import { htmlPage, pageFooterQuote } from '@/components/SystemPage'
import { HtmlEmbed } from '@/components/HtmlEmbed'
import { PAGE_TOP_BLOCKS } from '@/blocks'
import { getPageBySlug } from '@/lib/content'
import { img } from '@/lib/format'
import { RESERVED_SLUGS } from '@/fields/slug'
import { siteBase } from '../berita/meta'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

/** Pages built in the CMS (collection "pages"), one URL segment: /hubungi. Static routes (/berita, /kempen…) win over this one. */
const load = async (params: Props['params']) => {
  const slug = decodeURIComponent((await params).slug).toLowerCase()
  // The home system page doc has slug "home" but lives at "/". The other system slugs are static routes.
  if (slug === 'home') permanentRedirect('/')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || (RESERVED_SLUGS as readonly string[]).includes(slug)) return null
  return getPageBySlug(slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params)
  if (!p || p.system_key) return { title: 'Halaman tidak dijumpai · Ar Rahmah Malaysia' }
  const hero = p.layout?.find((b) => b.blockType === 'hero')
  const pic = img(p.share_image, 'large') ?? img(hero && 'image' in hero ? hero.image : null, 'large')
  const description = p.meta_description || (hero && 'text' in hero ? hero.text : null) || undefined
  const url = `/${p.slug}`
  return {
    metadataBase: await siteBase(),
    title: `${p.title} · Ar Rahmah Malaysia`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'ms_MY',
      siteName: 'Pertubuhan Ar Rahmah Malaysia',
      title: p.title,
      description,
      url,
      images: [pic ? { url: pic.src, width: pic.width, height: pic.height, alt: pic.alt } : { url: '/assets/hero.jpg' }],
    },
  }
}

export default async function CmsPage({ params }: Props) {
  const p = await load(params)
  if (!p || p.system_key) notFound()
  const blocks = (p.layout ?? []) as LayoutBlock[]
  const first = visibleBlocks(blocks)[0]
  const startsWithHero = Boolean(first && PAGE_TOP_BLOCKS.has(first.blockType))

  const html = htmlPage(p)
  if (html) {
    return (
      <PageShell current="page" path={`/${p.slug}`} footerQuote={pageFooterQuote(p)}>
        <h1 className="visually-hidden">{p.title}</h1>
        <HtmlEmbed html={html} className="pb-html-page" />
      </PageShell>
    )
  }

  return (
    <PageShell current="page" path={`/${p.slug}`} footerQuote={pageFooterQuote(p)}>
      {startsWithHero ? null : (
        <section className="page-head band-ink">
          <div className="container head">
            <h1>{p.title}</h1>
            {p.meta_description ? <p className="lead">{p.meta_description}</p> : null}
          </div>
        </section>
      )}
      <RenderBlocks blocks={blocks} page="page" path={`/${p.slug}`} />
    </PageShell>
  )
}
