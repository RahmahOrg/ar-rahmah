import { getSettings } from '@/lib/content'
import { digits, waHref } from '@/lib/format'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "home-donate" (#sumbang): .give-text (ways to give as details[name=cara-sumbang], first open) + .account
 * (bank box from Tetapan: copy button for ui.js/motion.js, WhatsApp receipt) + .partner box. Same markup as the old page.
 */
export async function HomeDonate({ block: b, ctx }: BlockProps<BlockOf<'home-donate'>>) {
  const s = await getSettings()
  return (
    <section id={ctx.id} className="section">
      <div className="container split">
        <div className="give-text" data-reveal>
          {b.heading ? <h2>{b.heading}</h2> : null}
          {b.lead ? <p className="lead">{b.lead}</p> : null}
          <div className="ways">
            {(b.ways ?? []).map((w, i) => (
              <details name="cara-sumbang" open={i === 0} key={w.id ?? i}>
                <summary>
                  <b>{w.title}</b>
                  <i aria-hidden="true"></i>
                </summary>
                <p>
                  {w.text}
                  {w.tax_note ? (
                    <>
                      {' '}
                      <em>{w.tax_note}</em>.
                    </>
                  ) : null}
                </p>
              </details>
            ))}
          </div>
          {b.fine_print ? <p className="fine">{b.fine_print}</p> : null}
        </div>
        <div className="account" data-reveal>
          <div className="bank">
            <p>
              <span>{s.bank_name}</span>
              <br />
              <span>{s.bank_holder}</span>
            </p>
            <p className="acc" id="acc">
              {s.bank_acc}
            </p>
            <div className="row">
              <button className="btn btn-gold" type="button" data-copy={digits(s.bank_acc)} data-copied="Telah disalin">
                Salin no. akaun
              </button>
              <a className="btn btn-line" href={waHref(s.whatsapp || s.phone1, s.whatsapp_text)}>
                Hantar resit (WhatsApp)
              </a>
            </div>
            {b.account_note ? <p className="fine">{b.account_note}</p> : null}
          </div>
          <div className="partner">
            <h3>{b.partner_title}</h3>
            {b.partner_text ? <p>{b.partner_text}</p> : null}
            <a className="btn btn-line" href="/penaung">
              Program Penaung Dakwah
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
