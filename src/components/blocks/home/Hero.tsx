import { img, imgFit } from '@/lib/format'
import type { Media } from '@/payload-types'
import { Buttons, type Button } from '../common'
import type { BlockOf, BlockProps } from '../types'
import { HeroSlider, type HeroSlide } from './HeroSlider'

/** Static photo used when the block has no image (same file and alt as index.html). */
const HERO_FALLBACK = { src: '/assets/hero.jpg', alt: 'Pelajar dan guru di Islamic Centre Ar Rahmah, Utara Thailand', width: 1600, height: 721 }

/**
 * Block "home-hero": section.hero (h1, lead, .actions) and figure.hero-photo. One picture = still photo with parallax;
 * "Gambar tambahan (slider)" filled = a slider (HeroSlider.tsx). The give-bar hides while .hero .actions is visible (ui.js).
 */
export function HomeHero({ block: b, ctx }: BlockProps<BlockOf<'home-hero'>>) {
  const H = ctx.first ? 'h1' : 'h2'
  const main = img(b.image, 'large') ?? HERO_FALLBACK
  const slides: HeroSlide[] = [{ ...main, fit: imgFit(main), caption: b.caption }]
  for (const s of b.slides ?? []) {
    const pic = img(s.image as Media | number | null | undefined, 'large')
    if (pic) slides.push({ ...pic, fit: imgFit(pic), caption: s.caption })
  }
  return (
    <section id={ctx.id} className="hero">
      <div className="container">
        <div className="hero-text">
          <H>{b.heading}</H>
          {b.text ? <p className="lead">{b.text}</p> : null}
          <Buttons buttons={b.buttons as Button[]} ctx={ctx.link} />
        </div>
        <HeroSlider slides={slides} priority={ctx.first} />
      </div>
    </section>
  )
}
