import { getTiers } from '@/lib/content'
import { fmtRMWhole } from '@/lib/format'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "data-tiers" (Kategori Penaung): tier cards from the tiers collection (admin drag order), first one highlighted.
 * Same markup as the old /penaung #kategori. The button jumps to #daftar on /penaung (ui.js preselects #kat from
 * data-tier); on any other page it links to /penaung?kat=<name>#daftar (ui.js preselects on load).
 */
export async function Tiers({ block: b, ctx }: BlockProps<BlockOf<'data-tiers'>>) {
  const tiers = await getTiers()
  const href = (name: string) => (ctx.page === 'penaung' ? '#daftar' : `/penaung?kat=${encodeURIComponent(name)}#daftar`)
  return (
    <section id={ctx.id} className="band-2 section">
      <div className="container">
        <div className="head" data-reveal="">
          <h2>{b.heading}</h2>
          {b.lead && <p className="lead">{b.lead}</p>}
        </div>
        <div className="tiers" id="tiers" data-stagger="">
          {tiers.map((t, i) => (
            <div key={t.id} className={i === 0 ? 'tier top' : 'tier'}>
              <h3>{t.name}</h3>
              <div className="amt">{fmtRMWhole(t.amount)}</div>
              <p className="per">{t.note}</p>
              <a className={i === 0 ? 'btn btn-gold' : 'btn btn-line'} href={href(t.name)} data-tier={t.name}>
                Pilih kategori ini
              </a>
            </div>
          ))}
        </div>
        {b.quote && <p className="caption">{b.quote}</p>}
      </div>
    </section>
  )
}
