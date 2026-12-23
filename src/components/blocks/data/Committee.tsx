import { getCommittee, type Committee as Member } from '@/lib/content'
import { img, imgFit, initials, telHref, type ImageSize } from '@/lib/format'
import type { BlockOf, BlockProps } from '../types'

/**
 * .ajk-photo with the member photo, or their initials as text when no photo is set.
 * data-initials lets ui.js swap in the initials if the image fails to load (the source's inline onerror).
 * .tight (zoomed crop) follows the member's photo_tight checkbox.
 */
function Photo({ m, size }: { m: Member; size: ImageSize }) {
  const p = img(m.photo, size)
  const ini = initials(m.name)
  return (
    <div className={'ajk-photo' + (p && m.photo_tight ? ' tight' : '')} data-initials={p ? ini : undefined}>
      {p ? <img {...imgFit(p)} src={p.src} alt={p.alt || m.name} loading="lazy" /> : ini}
    </div>
  )
}

/** Name, role and the Pekerjaan / No. HP list, shared by the lead person, AJK grid and advisors. */
function Info({ m }: { m: Member }) {
  return (
    <div>
      <h3>{m.name}</h3>
      <p className="role">{m.position}</p>
      {m.job || m.phone ? (
        <dl className="ajk-meta">
          {m.job ? (
            <>
              <dt>Pekerjaan</dt>
              <dd>{m.job}</dd>
            </>
          ) : null}
          {m.phone ? (
            <>
              <dt>No. HP</dt>
              <dd>
                <a href={telHref(m.phone)}>{m.phone}</a>
              </dd>
            </>
          ) : null}
        </dl>
      ) : null}
    </div>
  )
}

/**
 * Block "data-committee" (Senarai AJK / penasihat). Fetches its own list (getCommittee, admin drag order).
 * AJK: the first member is the Pengerusi (.lead-person), the rest go in .ajk-grid.
 * Penasihat: band-2 split with .advisors; nothing is rendered when there are no advisors.
 */
export async function Committee({ block: b, ctx }: BlockProps<BlockOf<'data-committee'>>) {
  const group = b.group === 'penasihat' ? 'penasihat' : 'ajk'
  const members = await getCommittee(group)

  if (group === 'penasihat') {
    if (!members.length) return null
    return (
      <section id={ctx.id} className="band-2 section">
        <div className="container split">
          <div className="benefits-head" data-reveal>
            <h2>{b.heading}</h2>
          </div>
          <ul className="advisors" data-stagger>
            {members.map((m) => (
              <li key={m.id}>
                <Photo m={m} size="thumb" />
                <Info m={m} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  const [chair, ...rest] = members
  return (
    <section id={ctx.id} className="section">
      <div className="container">
        <div className="head stack" data-reveal>
          <h2>{b.heading}</h2>
        </div>
        {chair ? (
          <article className="lead-person" data-reveal>
            <Photo m={chair} size="card" />
            <Info m={chair} />
          </article>
        ) : null}
        {rest.length ? (
          <ul className="ajk-grid" data-stagger>
            {rest.map((m) => (
              <li key={m.id}>
                <Photo m={m} size="card" />
                <Info m={m} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
