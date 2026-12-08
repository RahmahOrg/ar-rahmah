import { InterestForm } from '@/app/(frontend)/penaung/InterestForm'
import { getSettings, getTiers, UNDECIDED_TIER } from '@/lib/content'
import { telHref } from '@/lib/format'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "penaung-form" (#daftar): intro, contact list (phone + e-mail from Tetapan) and the interest form.
 * Tier options come from "Kategori Penaung". createEnquiry() accepts this block's undecided_option (contract, §14.6).
 */
export async function Form({ block: b, ctx }: BlockProps<BlockOf<'penaung-form'>>) {
  const [s, tiers] = await Promise.all([getSettings(), getTiers()])
  return (
    <section id={ctx.id} className="band-2 section">
      <div className="container split">
        <div className="form-intro" data-reveal="">
          <h2>{b.heading}</h2>
          {b.lead && <p className="lead">{b.lead}</p>}
          <ul className="meta-list">
            {(b.contact_role || b.contact_name) && (
              <li>
                <span>{b.contact_role}</span>
                <span>{b.contact_name}</span>
              </li>
            )}
            {s.phone1 && (
              <li>
                <span>Telefon</span>
                <span>
                  <a href={telHref(s.phone1)}>{s.phone1}</a>
                </span>
              </li>
            )}
            {s.email && (
              <li>
                <span>E-mel</span>
                <span>
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </span>
              </li>
            )}
          </ul>
          {b.note && <p className="fine form-note">{b.note}</p>}
        </div>
        <div className="form-box" data-reveal="">
          <InterestForm tiers={tiers.map((t) => t.name)} undecided={b.undecided_option || UNDECIDED_TIER} doneText={b.done_text} pdpaText={b.pdpa_text} />
        </div>
      </div>
    </section>
  )
}
