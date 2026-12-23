/* Components of the "common" blocks (src/blocks/common). Each reuses the site's classes; new rules are in style.css
 * under "page builder". Consecutive paper sections collapse their top padding (.pb-block + .pb-block). */
import type { CSSProperties } from 'react'
import type { Campaign } from '@/payload-types'
import { campaignEnded, getActiveCampaigns, getPublishedNews } from '@/lib/content'
import { img, imgFit, srcSet } from '@/lib/format'
import { HtmlEmbed } from '../../HtmlEmbed'
import { resolveHref, type CmsLink, type LinkContext } from '@/lib/links'
import { youtubeEmbed, youtubeId } from '@/lib/youtube'
import { CampaignCard, CampaignGrid } from '../../CampaignCard'
import { NewsList } from '../../NewsCard'
import { RichBody } from '../../RichBody'
import type { BlockMap, BlockOf, BlockProps } from '../types'

export type Button = { label: string; style?: 'gold' | 'line' | null } & CmsLink & { id?: string | null }

/** .actions row of CMS buttons (gold / line). Exported for other areas' blocks. */
export function Buttons({ buttons, ctx, firstGold = false }: { buttons?: Button[] | null; ctx: LinkContext; firstGold?: boolean }) {
  const list = (buttons ?? []).map((b) => ({ ...b, href: resolveHref(b, ctx) })).filter((b) => b.href)
  if (!list.length) return null
  return (
    <div className="actions">
      {list.map((b, i) => {
        const gold = firstGold ? i === 0 : b.style !== 'line'
        const external = /^https?:\/\//.test(b.href!)
        return (
          <a
            key={b.id ?? i}
            className={gold ? 'btn btn-gold' : 'btn btn-line'}
            href={b.href!}
            {...(external ? { target: '_blank', rel: 'noopener' } : {})}
          >
            {b.label}
          </a>
        )
      })}
    </div>
  )
}

function Hero({ block: b, ctx }: BlockProps<BlockOf<'hero'>>) {
  const H = ctx.first ? 'h1' : 'h2'
  const pic = img(b.image, 'large')
  if (!pic) {
    return (
      <section className="page-head band-ink pb-hero" id={ctx.id}>
        <div className="container head">
          <H>{b.heading}</H>
          <div className="head-side">
            {b.text ? <p className="lead">{b.text}</p> : null}
            <Buttons buttons={b.buttons as Button[]} ctx={ctx.link} />
          </div>
        </div>
      </section>
    )
  }
  const set = srcSet(b.image)
  return (
    <section className="hero hero--page pb-hero" id={ctx.id}>
      <div className="container">
        <div className="hero-text">
          <H>{b.heading}</H>
          {b.text ? <p className="lead">{b.text}</p> : null}
          <Buttons buttons={b.buttons as Button[]} ctx={ctx.link} />
        </div>
        <figure className="hero-photo">
          <div className="frame" data-parallax>
            <img
              {...imgFit(pic)}
              src={pic.src}
              srcSet={set}
              sizes={set ? '(max-width: 60rem) 100vw, 50vw' : undefined}
              alt={pic.alt}
              width={pic.width ?? 1600}
              height={pic.height ?? 900}
              {...(ctx.first ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
            />
          </div>
        </figure>
      </div>
    </section>
  )
}

function Text({ block: b, ctx }: BlockProps<BlockOf<'text'>>) {
  return (
    <section className="section pb-block" id={ctx.id}>
      <div className="container">
        <div className="pb-text" data-reveal>
          {b.heading ? <h2>{b.heading}</h2> : null}
          <RichBody data={b.body} />
        </div>
      </div>
    </section>
  )
}

function ImageText({ block: b, ctx }: BlockProps<BlockOf<'imageText'>>) {
  const pic = img(b.image, 'large')
  const set = srcSet(b.image)
  return (
    <section className="section pb-block" id={ctx.id}>
      <div className="container">
        <div className={b.image_side === 'right' ? 'prog-panel pb-imgtext is-flip' : 'prog-panel pb-imgtext'}>
          {pic ? (
            <div className="prog-photo" data-reveal-image>
              <img
                {...imgFit(pic)}
                src={pic.src}
                srcSet={set}
                sizes={set ? '(max-width: 40rem) 100vw, (max-width: 60rem) 50vw, 760px' : undefined}
                alt={pic.alt}
                width={pic.width}
                height={pic.height}
                loading="lazy"
              />
            </div>
          ) : null}
          <div className="prog-text" data-reveal>
            <h2>{b.heading}</h2>
            <RichBody data={b.body} className="pb-imgtext__body" />
            <Buttons buttons={b.buttons as Button[]} ctx={ctx.link} />
          </div>
        </div>
      </div>
    </section>
  )
}

function Gallery({ block: b, ctx }: BlockProps<BlockOf<'gallery'>>) {
  const items = (b.images ?? []).map((it) => ({ ...it, pic: img(it.image, 'card'), set: srcSet(it.image) })).filter((it) => it.pic)
  if (!items.length) return null
  return (
    <section className="section pb-block" id={ctx.id}>
      <div className="container">
        {b.heading ? (
          <div className="head" data-reveal>
            <h2>{b.heading}</h2>
          </div>
        ) : null}
        <ul className="pb-gallery" data-stagger>
          {items.map((it, i) => (
            <li key={it.id ?? i}>
              <figure>
                <img
                  {...imgFit(it.pic)}
                  src={it.pic!.src}
                  srcSet={it.set}
                  sizes={it.set ? '(max-width: 40rem) 50vw, (max-width: 60rem) 50vw, 460px' : undefined}
                  alt={it.pic!.alt}
                  width={it.pic!.width}
                  height={it.pic!.height}
                  loading="lazy"
                />
                {it.caption ? <figcaption>{it.caption}</figcaption> : null}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Stats({ block: b, ctx }: BlockProps<BlockOf<'stats'>>) {
  const items = b.items ?? []
  if (!items.length) return null
  return (
    <section className="section pb-block" id={ctx.id}>
      <div className="container">
        {b.heading ? (
          <div className="head" data-reveal>
            <h2>{b.heading}</h2>
          </div>
        ) : null}
        <dl className="figures pb-figures" style={{ '--cols': Math.min(items.length, 4) } as CSSProperties} data-stagger>
          {items.map((it, i) => (
            <div key={it.id ?? i}>
              <dt data-count>{it.value}</dt>
              <dd>{it.caption}</dd>
            </div>
          ))}
        </dl>
        {b.note ? <p className="caption figures-note">{b.note}</p> : null}
      </div>
    </section>
  )
}

function Cta({ block: b, ctx }: BlockProps<BlockOf<'cta'>>) {
  return (
    <section className="section-s band-ink pb-cta" id={ctx.id}>
      <div className="container head">
        <h2>{b.heading}</h2>
        <div className="head-side">
          {b.text ? <p className="lead">{b.text}</p> : null}
          <Buttons buttons={b.buttons as Button[]} ctx={ctx.link} firstGold />
        </div>
      </div>
    </section>
  )
}

function Faq({ block: b, ctx }: BlockProps<BlockOf<'faq'>>) {
  const items = b.items ?? []
  if (!items.length) return null
  return (
    <section className="section pb-block" id={ctx.id}>
      <div className="container split">
        <div className="pb-faq__head" data-reveal>
          {b.heading ? <h2>{b.heading}</h2> : null}
          {b.text ? <p className="lead">{b.text}</p> : null}
        </div>
        <div className="ways pb-faq" data-reveal>
          {items.map((it, i) => (
            <details name={`faq-${b.id ?? 'x'}`} key={it.id ?? i}>
              <summary>
                <b>{it.question}</b>
                <i aria-hidden="true"></i>
              </summary>
              <p>{it.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Same markup as the home #berita section (anchor "berita", 3 items → the phone rail). */
async function LatestNews({ block: b, ctx }: BlockProps<BlockOf<'latestNews'>>) {
  const n = Math.min(Math.max(b.count ?? 3, 1), 9)
  const news = await getPublishedNews(n)
  return (
    <section id={ctx.id} className="band-2 section">
      <div className="container">
        <div className="head" data-reveal>
          <h2>{b.heading || 'Berita terkini'}</h2>
          <div className="head-side">
            <a className="btn btn-line" href="/berita">
              Semua berita
            </a>
          </div>
        </div>
        <NewsList news={news} className={n === 3 ? 'news news--home news--rail' : 'news news--grid'} />
      </div>
    </section>
  )
}

function Video({ block: b, ctx }: BlockProps<BlockOf<'video'>>) {
  const id = youtubeId(b.url)
  if (!id) return null
  return (
    <section className="section pb-block" id={ctx.id}>
      <div className="container">
        {b.heading ? (
          <div className="head" data-reveal>
            <h2>{b.heading}</h2>
          </div>
        ) : null}
        <figure className="pb-video" data-reveal>
          <div className="pb-video__frame">
            <iframe
              src={youtubeEmbed(id)}
              title={b.heading || b.caption || 'Video YouTube'}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          {b.caption ? <figcaption>{b.caption}</figcaption> : null}
        </figure>
      </div>
    </section>
  )
}

async function Campaigns({ block: b, ctx }: BlockProps<BlockOf<'campaignCards'>>) {
  if (b.mode === 'one') {
    const c = b.campaign && typeof b.campaign === 'object' ? (b.campaign as Campaign) : null
    if (!c || (c._status !== 'published' && !ctx.preview)) return null
    return (
      <section className="section pb-block" id={ctx.id}>
        <div className="container">
          {b.heading ? (
            <div className="head" data-reveal>
              <h2>{b.heading}</h2>
            </div>
          ) : null}
          <div className="news news--grid kempen-grid kempen-grid--one" data-stagger>
            <CampaignCard campaign={c} ended={campaignEnded(c)} />
          </div>
        </div>
      </section>
    )
  }
  const list = (await getActiveCampaigns()).slice(0, 3)
  if (!list.length) return null
  return (
    <section className="section pb-block" id={ctx.id}>
      <div className="container">
        <div className="head" data-reveal>
          <h2>{b.heading || 'Kempen semasa'}</h2>
          <div className="head-side">
            <a className="btn btn-line" href="/kempen">
              Semua kempen
            </a>
          </div>
        </div>
        <CampaignGrid campaigns={list} />
      </div>
    </section>
  )
}

/** Navy title band (h1 when first): same markup as the old /ajk and /ketelusan page heads.
 * With a button, the lead and the button (no .actions wrapper) sit in .head-side (ketelusan); without, the lead follows the h1 (ajk). */
function PageHead({ block: b, ctx }: BlockProps<BlockOf<'page-head'>>) {
  const H = ctx.first ? 'h1' : 'h2'
  const links = ((b.buttons ?? []) as Button[]).map((x) => ({ ...x, href: resolveHref(x, ctx.link) })).filter((x) => x.href)
  const lead = b.lead ? <p className="lead">{b.lead}</p> : null
  return (
    <section className="page-head band-ink" id={ctx.id}>
      <div className="container head">
        <H>{b.heading}</H>
        {links.length ? (
          <div className="head-side">
            {lead}
            {links.map((x, i) => (
              <a key={x.id ?? i} className={x.style === 'gold' ? 'btn btn-gold' : 'btn btn-line'} href={x.href!}>
                {x.label}
              </a>
            ))}
          </div>
        ) : (
          lead
        )}
      </div>
    </section>
  )
}

/** "HTML sendiri": pasted HTML (cleaned on save) in a Shadow DOM; normal width or edge to edge. */
function Html({ block: b, ctx }: BlockProps<BlockOf<'html'>>) {
  if (!b.html) return null
  if (b.html_width === 'full') return <HtmlEmbed html={b.html} id={ctx.id} className="pb-html is-full" />
  return (
    <section className="section pb-block pb-html" id={ctx.id}>
      <div className="container">
        <HtmlEmbed html={b.html} />
      </div>
    </section>
  )
}

/** Area "common": slug → component. */
export const COMMON_BLOCK_COMPONENTS: BlockMap = {
  hero: Hero,
  'page-head': PageHead,
  text: Text,
  imageText: ImageText,
  gallery: Gallery,
  stats: Stats,
  cta: Cta,
  faq: Faq,
  latestNews: LatestNews,
  video: Video,
  campaignCards: Campaigns,
  html: Html,
}
