import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components'
import { BclEmbed } from '@/components/BclEmbed'
import { CampaignGrid, campaignHref } from '@/components/CampaignCard'
import { CampaignProgress } from '@/components/CampaignProgress'
import { RichBody } from '@/components/RichBody'
import { campaignEnded, getActiveCampaigns, getCampaignBySlug, getSettings } from '@/lib/content'
import { parseBcl } from '@/lib/bcl'
import { img, imgFit, srcSet, waHref } from '@/lib/format'
import { siteBase } from '../../berita/meta'

export const dynamic = 'force-dynamic'

const SITE = 'Ar Rahmah Malaysia'

type Props = { params: Promise<{ slug: string }> }

const load = async (params: Props['params']) => getCampaignBySlug(decodeURIComponent((await params).slug))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await load(params)
  if (!c) return { title: `Kempen tidak dijumpai · ${SITE}` }
  const description = c.summary || 'Kempen sumbangan Pertubuhan Ar Rahmah Malaysia.'
  const pic = img(c.cover, 'large')
  const url = campaignHref(c)
  return {
    metadataBase: await siteBase(),
    title: `${c.title} · ${SITE}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'ms_MY',
      siteName: 'Pertubuhan Ar Rahmah Malaysia',
      title: c.title,
      description,
      url,
      images: [pic ? { url: pic.src, width: pic.width, height: pic.height, alt: pic.alt } : { url: '/assets/hero.jpg' }],
    },
    twitter: { card: 'summary_large_image', title: c.title, description },
  }
}

/** Campaign page: hero + facts, story, the BCL form (or an ended / coming-soon note), then other campaigns. */
export default async function KempenPage({ params }: Props) {
  const c = await load(params)
  if (!c) notFound()
  const [s, active] = await Promise.all([getSettings(), getActiveCampaigns()])

  const ended = campaignEnded(c)
  const bcl = parseBcl(c.bcl_url)
  const others = active.filter((o) => o.id !== c.id).slice(0, 3)
  const pic = img(c.cover, 'large')
  const set = srcSet(c.cover)
  const facts = (c.facts ?? []).filter((f) => f.label && f.value)
  const base = await siteBase()
  const shareText = `${c.title}\n${new URL(campaignHref(c), base).toString()}`
  const askWa = waHref(s.whatsapp || s.phone1, `Assalamualaikum, saya ingin menyumbang untuk kempen "${c.title}".`)

  // No BCL form yet: the sticky "Sumbang" goes to the general ways to give, and the hero button says what #borang holds.
  return (
    <PageShell current="kempen" giveHref={ended || !bcl ? '/#sumbang' : '#borang'}>
      <section className="hero hero--page kempen-hero">
        <div className="container">
          <div className="hero-text">
            <p className="kempen-crumb">
              <a href="/kempen">Kempen</a>
              {ended ? <span className="kempen-status is-ended">Tamat</span> : <span className="kempen-status">Aktif</span>}
            </p>
            <h1>{c.title}</h1>
            {c.summary ? <p className="lead">{c.summary}</p> : null}
            <CampaignProgress campaign={c} />
            <div className="actions">
              {ended ? (
                <a className="btn btn-gold" href="/#sumbang">
                  Sumbang kepada Ar Rahmah
                </a>
              ) : bcl ? (
                <a className="btn btn-gold" href="#borang">
                  Sumbang sekarang
                </a>
              ) : (
                <a className="btn btn-gold" href="#borang">
                  Cara menyumbang
                </a>
              )}
              <a className="btn btn-line" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener">
                Kongsi di WhatsApp
              </a>
            </div>
          </div>
          <figure className="hero-photo">
            <div className="frame" data-parallax>
              <img
                {...imgFit(pic)}
                src={pic?.src || '/assets/hero.jpg'}
                srcSet={pic ? set : undefined}
                sizes={pic && set ? '(max-width: 60rem) 100vw, 50vw' : undefined}
                alt={pic?.alt || ''}
                width={pic?.width ?? 1600}
                height={pic?.height ?? 721}
                fetchPriority="high"
              />
            </div>
          </figure>
        </div>
        {facts.length ? (
          <div className="container kempen-facts-row">
            <dl className="kempen-facts" data-stagger>
              {facts.map((f, i) => (
                <div key={f.id ?? i}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </section>

      {c.body ? (
        <section className="section kempen-story">
          <div className="container split">
            <div className="kempen-story__head" data-reveal>
              <h2>Kisah kempen</h2>
            </div>
            <div className="kempen-story__body" data-reveal>
              <RichBody data={c.body} />
            </div>
          </div>
        </section>
      ) : null}

      <section id="borang" className="section band-2 kempen-give">
        <div className="container split">
          <div className="give-text" data-reveal>
            {ended ? (
              <>
                <h2>Kempen ini telah tamat</h2>
                <p className="lead">Terima kasih kepada semua yang telah menyumbang. Borang sumbangan untuk kempen ini sudah ditutup.</p>
              </>
            ) : (
              <>
                <h2>Sumbang untuk kempen ini</h2>
                {bcl ? (
                  <>
                    <p className="lead">Isi borang dan bayar terus di halaman ini. Resit dihantar ke e-mel anda.</p>
                    <p className="fine">Pembayaran diproses dengan selamat oleh BeriSalam.</p>
                  </>
                ) : (
                  <p className="lead">Borang sumbangan dalam talian untuk kempen ini sedang disediakan.</p>
                )}
              </>
            )}
          </div>
          <div className="account kempen-form">
            {ended ? (
              <div className="kempen-note">
                <h3>Anda masih boleh membantu</h3>
                <p>Sumbangan terus kepada Ar Rahmah menyokong pelajar dan program dakwah sepanjang tahun.</p>
                <div className="row">
                  <a className="btn btn-gold" href="/#sumbang">
                    Cara menyumbang
                  </a>
                  <a className="btn btn-line" href="/kempen">
                    Lihat kempen lain
                  </a>
                </div>
              </div>
            ) : bcl ? (
              <BclEmbed embedUrl={bcl.embed} formUrl={bcl.form} title={c.title} />
            ) : (
              <div className="kempen-note">
                <h3>Borang sumbangan akan dibuka tidak lama lagi</h3>
                <p>Sementara itu, hubungi kami di WhatsApp untuk menyumbang kepada kempen ini, atau salurkan terus ke akaun Ar Rahmah.</p>
                <div className="row">
                  <a className="btn btn-gold" href={askWa}>
                    Hubungi di WhatsApp
                  </a>
                  <a className="btn btn-line" href="/#sumbang">
                    Cara lain menyumbang
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {others.length ? (
        <section id="kempen-lain" className="section">
          <div className="container">
            <div className="head" data-reveal>
              <h2>Kempen lain</h2>
              <div className="head-side">
                <a className="btn btn-line" href="/kempen">
                  Semua kempen
                </a>
              </div>
            </div>
            <CampaignGrid campaigns={others} className="news--rail" />
          </div>
        </section>
      ) : null}
    </PageShell>
  )
}
