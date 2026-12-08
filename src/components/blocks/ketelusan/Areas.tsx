import type { BlockOf, BlockProps } from '../types'

/**
 * Block "ketelusan-areas" (Ke mana dana disalurkan). Same markup as the old /ketelusan #agihan section
 * (className before id, as the old route wrote it).
 */
export function Areas({ block: b, ctx }: BlockProps<BlockOf<'ketelusan-areas'>>) {
  const areas = b.areas ?? []
  return (
    <section className="band-2 section" id={ctx.id}>
      <div className="container">
        <div className="head" data-reveal>
          <h2>{b.heading}</h2>
          {b.lead ? <p className="lead">{b.lead}</p> : null}
        </div>
        <ol className="agihan" data-stagger>
          {areas.map((a, i) => (
            // One text run per <li> so the CSS grid keeps the counter + label in two columns.
            <li key={a.id ?? i}>{a.percent != null ? `${a.name} (${a.percent}%)` : a.name}</li>
          ))}
        </ol>
      </div>
    </section>
  )
}
