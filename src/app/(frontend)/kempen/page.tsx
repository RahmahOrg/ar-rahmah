import type { Metadata } from 'next'
import { PageShell } from '@/components'
import { CampaignCard, CampaignGrid } from '@/components/CampaignCard'
import { campaignEnded, getCampaigns } from '@/lib/content'
import { img } from '@/lib/format'
import { siteBase } from '../berita/meta'

export const dynamic = 'force-dynamic'

const TITLE = 'Kempen, Ar Rahmah Malaysia'
const DESCRIPTION = 'Kempen sumbangan semasa Pertubuhan Ar Rahmah Malaysia untuk pelajar mualaf dan masyarakat pedalaman di Utara Thailand.'

export async function generateMetadata(): Promise<Metadata> {
  const [first] = (await getCampaigns()).filter((c) => !campaignEnded(c))
  const pic = img(first?.cover, 'large')
  return {
    metadataBase: await siteBase(),
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: '/kempen' },
    openGraph: {
      type: 'website',
      locale: 'ms_MY',
      siteName: 'Pertubuhan Ar Rahmah Malaysia',
      title: TITLE,
      description: DESCRIPTION,
      url: '/kempen',
      images: [pic ? { url: pic.src, width: pic.width, height: pic.height, alt: pic.alt } : { url: '/assets/hero.jpg' }],
    },
  }
}

/** All campaigns: active ones as cards (drag order), then the ended ones, smaller. */
export default async function KempenListPage() {
  const all = await getCampaigns()
  const active = all.filter((c) => !campaignEnded(c))
  const ended = all.filter((c) => campaignEnded(c))

  return (
    <PageShell current="kempen">
      <section className="page-head band-ink">
        <div className="container head">
          <h1>Kempen sumbangan</h1>
          <div className="head-side">
            <p className="lead">Pilih kempen yang dekat di hati anda. Setiap kempen ada borang sumbangan sendiri, dan laporan dikongsi selepas program.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {active.length ? (
            <CampaignGrid campaigns={active} />
          ) : (
            <div className="kempen-note kempen-note--empty">
              <h2>Tiada kempen aktif buat masa ini</h2>
              <p>Anda masih boleh menyumbang terus kepada Ar Rahmah untuk program sepanjang tahun.</p>
              <div className="row">
                <a className="btn btn-gold" href="/#sumbang">
                  Cara menyumbang
                </a>
              </div>
            </div>
          )}

          {ended.length ? (
            <div className="kempen-past">
              <h2 data-reveal>Kempen yang telah tamat</h2>
              <div className="news kempen-grid kempen-grid--past" data-stagger>
                {ended.map((c) => (
                  <CampaignCard key={c.id} campaign={c} ended />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </PageShell>
  )
}
