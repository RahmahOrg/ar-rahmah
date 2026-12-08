import type { BlockOf, BlockProps } from '../types'

/** Block "penaung-roles": navy band with h2 and ul.roles (b + span). Same markup as the old /penaung. */
export function Roles({ block: b, ctx }: BlockProps<BlockOf<'penaung-roles'>>) {
  return (
    <section id={ctx.id} className="band-ink section">
      <div className="container">
        <div className="head stack" data-reveal="">
          <h2>{b.heading}</h2>
        </div>
        <ul className="roles" data-stagger="">
          {b.roles?.map((r, i) => (
            <li key={r.id ?? i}>
              <b>{r.title}</b>
              <span>{r.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
