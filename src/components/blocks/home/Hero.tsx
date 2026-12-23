import { img, imgFit } from '@/lib/format'
import { Buttons, type Button } from '../common'
import type { BlockOf, BlockProps } from '../types'

/** Static photo used when the block has no image (same file and alt as index.html). */
const HERO_FALLBACK = { src: '/assets/hero.jpg', alt: 'Pelajar dan guru di Islamic Centre Ar Rahmah, Utara Thailand', width: 1600, height: 721 }

/**
 * Block "home-hero": section.hero exactly as the old home page (h1, lead, .actions, figure.hero-photo with the
 * parallax frame and caption). The give-bar hides while .hero .actions is visible (ui.js).
 */
export function HomeHero({ block: b, ctx }: BlockProps<BlockOf<'home-hero'>>) {
  const H = ctx.first ? 'h1' : 'h2'
  const hero = img(b.image, 'large') ?? HERO_FALLBACK
  return (
    <section id={ctx.id} className="hero">
      <div className="container">
        <div className="hero-text">
          <H>{b.heading}</H>
          {b.text ? <p className="lead">{b.text}</p> : null}
          <Buttons buttons={b.buttons as Button[]} ctx={ctx.link} />
        </div>
        <figure className="hero-photo">
          <div className="frame" data-parallax>
            <img
              {...imgFit(hero)}
              src={hero.src}
              alt={hero.alt}
              width={hero.width ?? 1600}
              height={hero.height ?? 721}
              {...(ctx.first ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
            />
          </div>
          {b.caption ? <figcaption>{b.caption}</figcaption> : null}
        </figure>
      </div>
    </section>
  )
}
