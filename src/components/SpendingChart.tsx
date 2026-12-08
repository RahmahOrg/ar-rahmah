import type { Spending } from '@/payload-types'
import { fmtRM, shortRM } from '@/lib/format'

function range(rows: Spending[]): string {
  if (!rows.length) return ''
  const a = rows[0]!.year
  const b = rows[rows.length - 1]!.year
  return a === b ? String(a) : `${a} hingga ${b}`
}

/**
 * The spending bar chart panel (#perbelanjaan), exactly as site.js built it, but server-rendered.
 * Used on / (inside #ketelusan) and on /ketelusan. ui.js wires hover/focus/click + prev/next;
 * motion.js grows the bars ([data-grow]).
 * The active bar is the latest "actual" year (2025 today), else the last bar.
 */
export function SpendingChart({ spending }: { spending: Spending[] }) {
  const sp = [...spending].sort((a, b) => a.year - b.year)
  const max = Math.max(...sp.map((x) => +x.amount), 1)
  const cols = `repeat(${sp.length},1fr)`
  const actual = sp.filter((x) => x.type !== 'projection')
  const proj = sp.filter((x) => x.type === 'projection')
  const active = actual[actual.length - 1] ?? sp[sp.length - 1]
  const label = (x: Spending) => (x.type === 'projection' ? 'Unjuran' : 'Perbelanjaan sebenar')
  const aria = [actual.length ? `Perbelanjaan ${range(actual)}` : '', proj.length ? `unjuran ${range(proj)}` : '']
    .filter(Boolean)
    .join(' dan ')

  return (
    <div className="chart-panel" id="perbelanjaan">
      <button type="button" className="chart-nav prev" id="chart-prev" aria-label="Tahun sebelumnya">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <button type="button" className="chart-nav next" id="chart-next" aria-label="Tahun seterusnya">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
      <div className="chart-head">
        <p className="chart-readout" aria-live="polite">
          Tahun <strong id="ro-year">{active?.year}</strong>:{' '}
          <strong className="ro-amt" id="ro-amt">
            {active ? fmtRM(active.amount) : ''}
          </strong>{' '}
          <span className="ro-type" id="ro-type">
            {active ? `(${label(active).toLowerCase()})` : ''}
          </span>
        </p>
        <div className="legend">
          {actual.length ? (
            <span>
              <i aria-hidden="true"></i>Perbelanjaan sebenar, {range(actual)}
            </span>
          ) : null}
          {proj.length ? (
            <span>
              <i className="p" aria-hidden="true"></i>Unjuran, {range(proj)}
            </span>
          ) : null}
        </div>
      </div>
      <div className="chart-scroll" id="chart-scroll">
        <div className="chart" data-grow role="list" aria-label={aria} id="chart" style={{ gridTemplateColumns: cols }}>
          {sp.map((x) => {
            const isProj = x.type === 'projection'
            const lbl = label(x)
            const pct = Math.max(4, (x.amount / max) * 92).toFixed(1)
            return (
              <div
                key={x.id}
                className={'bar-col' + (x === active ? ' active' : '')}
                role="listitem"
                tabIndex={0}
                aria-label={`${x.year}: ${fmtRM(x.amount)}, ${lbl.toLowerCase()}`}
                data-y={x.year}
                data-a={x.amount}
                data-l={lbl}
              >
                <span className="bar-val" aria-hidden="true">
                  {shortRM(x.amount)}
                </span>
                <div className={'bar-rect' + (isProj ? ' proj' : '')} style={{ height: `${pct}%` }}></div>
              </div>
            )
          })}
        </div>
        <div className="years" id="years" style={{ gridTemplateColumns: cols }}>
          {sp.map((x) => {
            const isProj = x.type === 'projection'
            return (
              <span key={x.id} className={isProj ? 'proj-yr' : undefined}>
                {x.year}
                {isProj ? '*' : ''}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
