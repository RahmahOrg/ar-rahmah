import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { newsHref } from '@/components'
import { asSystemPage, missingSystemPage, SystemPageView, systemPageMetadata } from '@/components/SystemPage'
import { getNewsByLegacyId, getNewsBySlug, getPublishedNews, getSystemPage } from '@/lib/content'
import { img } from '@/lib/format'
import { siteBase } from './meta'

export const dynamic = 'force-dynamic'

const TITLE = 'Berita, Ar Rahmah Malaysia'
const DESCRIPTION = 'Berita dan aktiviti terkini Pertubuhan Ar Rahmah Malaysia di Utara Thailand.'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata(): Promise<Metadata> {
  const [latest] = await getPublishedNews()
  const pic = img(latest?.image, 'large')
  return systemPageMetadata('berita', {
    metadataBase: await siteBase(),
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: '/berita' },
    openGraph: {
      type: 'website',
      locale: 'ms_MY',
      siteName: 'Pertubuhan Ar Rahmah Malaysia',
      title: TITLE,
      description: DESCRIPTION,
      url: '/berita',
      images: [pic ? { url: pic.src, width: pic.width, height: pic.height, alt: pic.alt } : { url: '/assets/pelajar.jpg' }],
    },
  })
}

export default async function BeritaPage({ searchParams }: Props) {
  // Old static links: berita.html?id=n1 -> /berita/<slug>. Unknown or unpublished ids keep the
  // source behaviour: the list stays and a "Berita tidak dijumpai" article shows below it.
  const raw = (await searchParams).id
  const id = (Array.isArray(raw) ? raw[0] : raw)?.trim()
  if (id) {
    // News.legacy_id holds the old ids (n1…); berita?id=<slug> also works.
    const target = (await getNewsByLegacyId(id)) ?? (await getNewsBySlug(id))
    if (target) redirect(newsHref(target))
  }

  const doc = asSystemPage(await getSystemPage('berita'), 'berita')
  if (!doc) missingSystemPage('berita')
  // The berita blocks read ctx.searchParams.id to show "Berita tidak dijumpai" for unknown old ids.
  return <SystemPageView doc={doc} searchParams={id ? { id } : undefined} />
}
