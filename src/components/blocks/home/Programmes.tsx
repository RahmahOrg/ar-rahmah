import { img, imgFit, srcSet } from '@/lib/format'
import type { BlockOf, BlockProps } from '../types'

/** Programme photos used when a programme has no photo in the CMS (same files and alts as index.html). */
const PROG_FALLBACK: Record<string, { src: string; alt: string; width: number; height: number }> = {
  pendidikan: { src: '/assets/pendidikan.jpg', alt: 'Pelajar beratur untuk makan di asrama', width: 825, height: 1100 },
  dakwah: { src: '/assets/dakwah.jpg', alt: 'Pendakwah menziarahi rumah penduduk kampung', width: 1300, height: 975 },
  kebajikan: { src: '/assets/kebajikan.jpg', alt: 'Agihan barang keperluan kepada keluarga mualaf', width: 1200, height: 900 },
}

/**
 * Block "home-programmes" (#program): .head + .prog[data-tabs] with one article.prog-panel#teras-<anchor> per programme.
 * motion.js turns the panels into tabs (titles from [data-tab-title]). Same markup as the old page.
 */
export function HomeProgrammes({ block: b, ctx }: BlockProps<BlockOf<'home-programmes'>>) {
  return (
    <section id={ctx.id} className="section">
      <div className="container">
        <div className="head" data-reveal>
          {b.heading ? <h2>{b.heading}</h2> : null}
          {b.lead ? <p className="lead">{b.lead}</p> : null}
        </div>
        <div className="prog" data-tabs="Tiga teras utama">
          {(b.items ?? []).map((item, i) => {
            // Large copy (or the original) as src, plus a srcset with the 800w card copy: the photo is ~750px wide at 1440.
            const photo = img(item.photo, 'large') ?? (item.anchor ? PROG_FALLBACK[item.anchor] : null) ?? null
            const photoSet = srcSet(item.photo)
            return (
              <article className="prog-panel" id={item.anchor ? `teras-${item.anchor}` : undefined} data-tab-panel key={item.id ?? i}>
                {photo ? (
                  <div className="prog-photo">
                    <img
                      {...imgFit(photo)}
                      src={photo.src}
                      srcSet={photoSet}
                      sizes={photoSet ? '(max-width: 40rem) 100vw, (max-width: 60rem) 50vw, 760px' : undefined}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                    />
                  </div>
                ) : null}
                <div className="prog-text">
                  <h3 data-tab-title>{item.title}</h3>
                  {item.intro ? <p>{item.intro}</p> : null}
                  {item.bullets?.length ? (
                    <ul>
                      {item.bullets.map((bl, k) => (
                        <li key={bl.id ?? k}>{bl.text}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
