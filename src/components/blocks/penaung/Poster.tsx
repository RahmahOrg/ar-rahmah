import { img, imgFit } from '@/lib/format'
import { Buttons, type Button } from '../common'
import type { BlockOf, BlockProps } from '../types'

/** Static fallback (public/assets) when no photo is chosen, as in penaung.html. */
const FALLBACK = {
  src: '/assets/dakwah.jpg',
  alt: 'Pendakwah Ar Rahmah menziarahi keluarga di kampung pedalaman',
  width: 1300,
  height: 975,
}

/** Block "penaung-poster": section.poster (photo + .poster-panel with h1, text and buttons). Same markup as the old /penaung. */
export function Poster({ block: b, ctx }: BlockProps<BlockOf<'penaung-poster'>>) {
  const hero = img(b.image, 'large') ?? FALLBACK
  const H = ctx.first ? 'h1' : 'h2'
  return (
    <section id={ctx.id} className="poster" data-parallax="">
      <img {...imgFit(hero)} src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} fetchPriority="high" />
      <div className="container">
        <div className="poster-panel">
          <H>{b.heading}</H>
          {b.lead && <p>{b.lead}</p>}
          <Buttons buttons={b.buttons as Button[]} ctx={ctx.link} />
        </div>
      </div>
    </section>
  )
}
