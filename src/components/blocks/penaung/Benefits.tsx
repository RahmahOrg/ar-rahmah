import type { BlockOf, BlockProps } from '../types'

/** Block "penaung-benefits": h2 on the left, ol.benefits (b + span) on the right. Same markup as the old /penaung. */
export function Benefits({ block: b, ctx }: BlockProps<BlockOf<'penaung-benefits'>>) {
  return (
    <section id={ctx.id} className="section">
      <div className="container split">
        <div className="benefits-head" data-reveal="">
          <h2>{b.heading}</h2>
        </div>
        <ol className="benefits" data-stagger="">
          {b.benefits?.map((x, i) => (
            <li key={x.id ?? i}>
              <b>{x.title}</b>
              <span>{x.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
