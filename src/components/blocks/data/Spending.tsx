import { SpendingChart } from '@/components'
import { getSpending } from '@/lib/content'
import { resolveHref } from '@/lib/links'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "data-spending": same markup as the old home #ketelusan section (heading set) and the /ketelusan chart section
 * (heading empty: chart only). Fetches the spending rows itself.
 */
export async function Spending({ block: b, ctx }: BlockProps<BlockOf<'data-spending'>>) {
  const spending = await getSpending()
  const moreHref = b.more_label ? resolveHref({ link_type: 'custom', url: b.more_url || '/ketelusan' }, ctx.link) : null
  const trust = b.trust_items ?? []
  return (
    <section id={ctx.id} className="section">
      <div className="container">
        {b.heading ? (
          <div className="head" data-reveal>
            <h2>{b.heading}</h2>
            {b.lead ? <p className="lead">{b.lead}</p> : null}
          </div>
        ) : null}
        <SpendingChart spending={spending} />
        {moreHref ? (
          <div className="chart-foot">
            {b.more_text ? <p className="fine">{b.more_text}</p> : null}
            <a className="btn btn-line" href={moreHref}>
              {b.more_label}
            </a>
          </div>
        ) : null}
        {trust.length ? (
          <div className="trust">
            {b.trust_title ? <h3 data-reveal>{b.trust_title}</h3> : null}
            <ul data-stagger>
              {trust.map((it, i) => (
                <li key={it.id ?? i}>
                  <h4>{it.title}</h4>
                  <span>{it.text}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
