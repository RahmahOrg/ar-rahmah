import { getCentres } from '@/lib/content'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "data-centres" (home #centre): navy band, .centre-head + the centres table (#centres-body rows from the
 * "Islamic Centre" collection, admin drag order) and the total of active students. The total is the sum of the rows'
 * students (BUILD-NOTES §14.6), so it always matches the table. Same markup as the old home page.
 */
export async function Centres({ block: b, ctx }: BlockProps<BlockOf<'data-centres'>>) {
  const centres = await getCentres()
  const total = centres.reduce((sum, c) => sum + (Number(c.students) || 0), 0)
  // No heading and no intro (e.g. a block just added): drop the empty left column instead of leaving a blank half.
  const hasHead = Boolean(b.heading || b.lead)
  return (
    <section id={ctx.id} className="band-ink section">
      <div className={hasHead ? 'container split' : 'container'}>
        {hasHead ? (
          <div className="centre-head" data-reveal>
            {b.heading ? <h2>{b.heading}</h2> : null}
            {b.lead ? <p className="lead">{b.lead}</p> : null}
          </div>
        ) : null}
        <div className="centre-table">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Pusat</th>
                  <th scope="col" className="hide-sm">
                    Wilayah
                  </th>
                  <th scope="col" className="n">
                    Pelajar
                  </th>
                </tr>
              </thead>
              <tbody id="centres-body" data-stagger>
                {centres.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <b>{c.name}</b>
                      {c.note ? <span className="sub">{c.note}</span> : null}
                    </td>
                    <td className="hide-sm">{c.region}</td>
                    <td className="n">{c.students}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>
                    {b.asof ? (
                      <>
                        Jumlah pelajar aktif (<span>{b.asof}</span>)
                      </>
                    ) : (
                      'Jumlah pelajar aktif'
                    )}
                  </td>
                  <td className="hide-sm"></td>
                  <td className="n" id="centres-total">
                    {total}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          {b.note ? <p className="caption centre-note">{b.note}</p> : null}
        </div>
      </div>
    </section>
  )
}
