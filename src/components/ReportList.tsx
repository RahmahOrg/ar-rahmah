import type { ReportLink } from '@/lib/content'

/**
 * <ul class="rep-list" id="reports" data-stagger> as site.js built it.
 * Title "A · B" renders as "A<small>B</small>". Pass getReports() (public only).
 */
export function ReportList({ reports }: { reports: ReportLink[] }) {
  return (
    <ul className="rep-list" id="reports" data-stagger>
      {reports.length ? (
        reports.map((r) => {
          const parts = String(r.title || '').split(/\s+·\s+/)
          return (
            <li key={r.id}>
              <span>
                {parts[0]}
                {parts[1] ? <small>{parts.slice(1).join(', ')}</small> : null}
              </span>
              <span>
                <a href={r.url} {...(r.download ? { download: r.download } : {})}>
                  PDF
                </a>
              </span>
            </li>
          )
        })
      ) : (
        <li>
          <span>Tiada laporan lagi.</span>
          <span></span>
        </li>
      )}
    </ul>
  )
}
