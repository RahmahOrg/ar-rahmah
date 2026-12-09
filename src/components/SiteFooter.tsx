import { getNavigation, getSettings, isPreview } from '@/lib/content'
import { telHref } from '@/lib/format'
import { resolveHref, type LinkContext } from '@/lib/links'
import { DEFAULT_FOOTER, type FooterGroup } from '@/lib/nav-defaults'
import type { FooterQuote, PageKey } from './types'

/**
 * Footer (#hubungi). `quote` renders a separate light .quote-band section just above the footer (home and penaung only).
 * Contacts and bank come from "Maklumat pertubuhan"; the link columns ("Laman") from "Menu laman web".
 */
export async function SiteFooter({
  current,
  quote,
}: {
  current: PageKey
  quote?: FooterQuote | null
}) {
  const [s, nav, preview] = await Promise.all([getSettings(), getNavigation(), isPreview()])
  const ctx: LinkContext = { current, facebook: s.facebook, tiktok: s.tiktok, preview }
  const groups = ((nav.footer?.length ? nav.footer : DEFAULT_FOOTER) as FooterGroup[]).map((g) => ({
    title: g.title,
    links: (g.links ?? [])
      .map((l) => ({ label: l.label, href: resolveHref(l, ctx) }))
      .filter((l) => l.href),
  }))
  return (
    <>
      {quote?.text ? (
        <section className="quote-band" aria-label="Petikan">
          <div className="container">
            <figure className="quote-fig" data-reveal>
              <blockquote>
                <p>{`“${quote.text}”`}</p>
              </blockquote>
              {quote.cite ? (
                <figcaption>
                  <cite>{quote.cite}</cite>
                </figcaption>
              ) : null}
            </figure>
          </div>
        </section>
      ) : null}
      <footer className="foot" id="hubungi">
        <div className="container">
          <div className="foot-cols">
            <div className="foot-brand">
              <img src="/assets/logo-gold.png" alt="Ar Rahmah Malaysia" width={51} height={72} />
              <b>Pertubuhan Ar Rahmah Malaysia</b>
              {s.tagline_en ? (
                <p className="tag" lang="en">
                  {s.tagline_en}
                </p>
              ) : null}
              {s.address ? <p>{s.address}</p> : null}
            </div>
            <div>
              <h2>Hubungi</h2>
              {s.phone1 ? (
                <p className="contact">
                  <span>{s.phone1_name}</span>
                  <br />
                  <a href={telHref(s.phone1)}>{s.phone1}</a>
                </p>
              ) : null}
              {s.phone2 ? (
                <p className="contact">
                  <span>{s.phone2_name}</span>
                  <br />
                  <a href={telHref(s.phone2)}>{s.phone2}</a>
                </p>
              ) : null}
              {s.email ? (
                <p className="contact">
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </p>
              ) : null}
            </div>
            <div>
              <h2>Sumbangan</h2>
              <p>
                <span>{s.bank_name}</span>
                <br />
                <span>{s.bank_holder}</span>
              </p>
              <p className="foot-acc">{s.bank_acc}</p>
            </div>
            {groups.map((g, i) => (
              <div key={i}>
                <h2>{g.title}</h2>
                <ul>
                  {g.links.map((l, k) => (
                    <li key={k}>
                      <a href={l.href!}>{l.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="colophon">
            <p>© {new Date().getFullYear()} Pertubuhan Ar Rahmah Malaysia</p>
            <p>ROS {s.ros}</p>
            <p>
              <a href="/admin">Log masuk admin</a>
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}
