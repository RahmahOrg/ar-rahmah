import { ReportList } from '@/components'
import { getReports } from '@/lib/content'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "data-reports" (Senarai laporan PDF). Same markup as the old /ketelusan #laporan section (className before id).
 * Fetches the public reports itself (getReports, admin drag order).
 */
export async function Reports({ block: b, ctx }: BlockProps<BlockOf<'data-reports'>>) {
  const reports = await getReports()
  return (
    <section className="section" id={ctx.id}>
      <div className="container">
        <div className="head" data-reveal>
          <h2>{b.heading}</h2>
          {b.lead ? <p className="lead">{b.lead}</p> : null}
        </div>
        <ReportList reports={reports} />
        {b.caption ? <p className="caption">{b.caption}</p> : null}
      </div>
    </section>
  )
}
