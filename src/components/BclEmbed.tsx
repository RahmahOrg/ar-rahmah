'use client'
import { useEffect, useRef, useState } from 'react'

const SCRIPT = 'https://bcl.my/js/bc-encrypted-payment-embed.js'
const TIMEOUT_MS = 10000

/**
 * BCL payment form, embedded with BCL's official code:
 *   <div id="bcl-payment-form" data-url="…/embed/form/<slug>"></div> + bc-encrypted-payment-embed.js
 * The script turns the div into an auto-resizing iframe; payment continues in the page.
 * BCL allows ONE embed per page, so this component removes any earlier copy and re-runs the script
 * whenever the link changes (Live Preview refresh). If the form has not drawn itself after ~10s
 * (blocked script, offline) or JS is off, a "Buka borang sumbangan" button opens the normal BCL link.
 */
export function BclEmbed({ embedUrl, formUrl, title }: { embedUrl: string; formUrl: string; title?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'slow'>('idle')

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    setState('loading')

    document.querySelectorAll('#bcl-payment-form').forEach((el) => el.remove())
    document.querySelectorAll('script[data-bcl-embed]').forEach((el) => el.remove())

    const box = document.createElement('div')
    box.id = 'bcl-payment-form'
    box.setAttribute('data-url', embedUrl)
    host.appendChild(box)

    // The script fires this once the form inside the iframe has reported its height (= it is drawn).
    const onReady = () => setState('ready')
    window.addEventListener('bcl-height-changed', onReady)

    // Some white-label BCL hosts (e.g. *.berisalam.net) still speak the older "idse-*" message names
    // (idse-form-height, idse-redirect…). Re-post them under the "bcl-*" names so the official script
    // sizes the iframe and handles redirects exactly as for bcl.my forms.
    const onLegacy = (e: MessageEvent) => {
      const frame = host.querySelector('iframe')
      const data = e.data as { type?: unknown } | null
      if (!frame || e.source !== frame.contentWindow || !data || typeof data.type !== 'string' || !data.type.startsWith('idse-')) return
      const type = data.type === 'idse-form-height' ? 'bcl-form-height' : `bcl-${data.type.slice(5)}`
      window.dispatchEvent(new MessageEvent('message', { data: { ...data, type }, origin: e.origin, source: e.source }))
    }
    window.addEventListener('message', onLegacy)

    const s = document.createElement('script')
    s.src = SCRIPT
    s.async = true
    s.dataset.bclEmbed = '1'
    s.onerror = () => setState('slow')
    document.body.appendChild(s)

    const timer = window.setTimeout(() => setState((st) => (st === 'ready' ? st : 'slow')), TIMEOUT_MS)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('bcl-height-changed', onReady)
      window.removeEventListener('message', onLegacy)
      box.remove()
      s.remove()
    }
  }, [embedUrl])

  return (
    <div className={`bcl-embed is-${state}`}>
      <div className="bcl-embed__frame" ref={hostRef} aria-label={title ? `Borang sumbangan: ${title}` : 'Borang sumbangan'} />
      {state === 'loading' ? (
        <p className="bcl-embed__status" role="status">
          <span className="bcl-embed__spin" aria-hidden="true"></span>
          Memuatkan borang sumbangan…
        </p>
      ) : null}
      {state === 'slow' ? (
        <div className="bcl-embed__fallback" role="status">
          <p>Borang tidak dapat dipaparkan di sini. Anda masih boleh menyumbang melalui halaman borang BeriSalam.</p>
          <a className="btn btn-gold" href={formUrl} target="_blank" rel="noopener">
            Buka borang sumbangan
          </a>
        </div>
      ) : null}
      <noscript>
        <div className="bcl-embed__fallback">
          <p>Borang sumbangan memerlukan JavaScript. Buka borang di halaman BeriSalam:</p>
          <a className="btn btn-gold" href={formUrl}>
            Buka borang sumbangan
          </a>
        </div>
      </noscript>
    </div>
  )
}
