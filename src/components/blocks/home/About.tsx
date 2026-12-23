import { getSettings } from '@/lib/content'
import { img, imgFit, paragraphs } from '@/lib/format'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "home-about" (#tentang): .figures (count-up numbers) + "Sehingga …", then .split with the about text and the
 * organisation facts (values from Tetapan) next to figure.chair (photo, quote, name/role). Same markup as the old page.
 */
export async function HomeAbout({ block: b, ctx }: BlockProps<BlockOf<'home-about'>>) {
  const s = await getSettings()
  const figures = b.figures ?? []
  const chair = img(b.chair_photo, 'card') ?? { src: '/assets/pengerusi.jpg', alt: b.chair_name || '', width: 393, height: 500 }
  return (
    <section id={ctx.id} className="section">
      <div className="container">
        {figures.length || b.asof ? (
          <div className="figures-wrap" aria-label="Statistik semasa">
            <dl className="figures" data-stagger>
              {figures.map((f, i) => (
                <div key={f.id ?? i}>
                  <dt data-count>{f.value}</dt>
                  <dd>{f.caption}</dd>
                </div>
              ))}
            </dl>
            {b.asof ? (
              <p className="caption figures-note">
                Sehingga <span>{b.asof}</span>.
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="split">
          <div className="about-text" data-reveal>
            {b.heading ? <h2>{b.heading}</h2> : null}
            {paragraphs(b.text).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <dl className="facts">
              <div>
                <dt>Ditubuhkan</dt>
                <dd>{s.founded}</dd>
              </div>
              <div>
                <dt>No. Pendaftaran ROS</dt>
                <dd>{s.ros}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{s.status_text}</dd>
              </div>
              <div>
                <dt>Pejabat</dt>
                <dd>{s.office}</dd>
              </div>
            </dl>
          </div>
          <figure className="chair" data-stagger>
            <div className="frame" data-reveal-image>
              <img
                {...imgFit(chair)}
                src={chair.src}
                alt={chair.alt || b.chair_name || ''}
                width={chair.width ?? 393}
                height={chair.height ?? 500}
                loading="lazy"
              />
            </div>
            {b.chair_quote ? (
              <blockquote>
                <p>
                  “<span>{b.chair_quote}</span>”
                </p>
              </blockquote>
            ) : null}
            <figcaption>
              <b>{b.chair_name}</b>
              <span>{b.chair_role}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
