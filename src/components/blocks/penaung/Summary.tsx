import type { BlockOf, BlockProps } from '../types'

/** Block "penaung-summary": partnership text (left) + "Ramai yang mahu membantu, tetapi" box (right). Same markup as the old /penaung. */
export function Summary({ block: b, ctx }: BlockProps<BlockOf<'penaung-summary'>>) {
  return (
    <section id={ctx.id} className="section">
      <div className="container split">
        <div className="summary-text" data-reveal="">
          {b.heading && <h2>{b.heading}</h2>}
          {b.paragraphs?.map((x, i) => (
            <p key={x.id ?? i}>{x.text}</p>
          ))}
        </div>
        <div className="summary-side" data-reveal="">
          {b.problems_title && <h3>{b.problems_title}</h3>}
          {!!b.problems?.length && (
            <ul className="problems">
              {b.problems.map((x, i) => (
                <li key={x.id ?? i}>{x.text}</li>
              ))}
            </ul>
          )}
          {b.closer && <p className="closer">{b.closer}</p>}
        </div>
      </div>
    </section>
  )
}
