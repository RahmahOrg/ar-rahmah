'use client'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React, { useEffect, useState } from 'react'

type Summary = {
  total: number
  count: number
  beriSalam: { raised: number; target: number; title: string } | null
  webhookUrl: string | null
}

const rm = (n: number) => `RM ${n.toLocaleString('ms-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

/**
 * campaigns.funding.status_view: live totals for this campaign. Online = BeriSalam's own total for the form (or the
 * webhook payments, whichever is larger, same as the site) + "Kutipan lain". Target falls back to BeriSalam's.
 * Super Admin / Admin also get the optional webhook link (only needed for the per-donor list).
 */
export function FundingStatus() {
  const { id } = useDocumentInfo()
  const ownTarget = useFormFields(([f]) => Number(f['funding.target']?.value) || 0)
  const formLink = useFormFields(([f]) => (typeof f.bcl_url?.value === 'string' ? f.bcl_url.value : ''))
  const offline = useFormFields(([f]) => Number(f['funding.offline']?.value) || 0)
  const [s, setS] = useState<Summary | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let live = true
    const q = new URLSearchParams({ campaign: String(id ?? '') })
    if (formLink) q.set('form', formLink)
    fetch(`/api/bcl-payments/summary?${q}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => live && setS(j))
      .catch(() => live && setS(null))
    return () => {
      live = false
    }
  }, [id, formLink])

  const bs = s?.beriSalam ?? null
  const target = ownTarget > 0 ? ownTarget : (bs?.target ?? 0)
  const bcl = Math.max(s?.total ?? 0, bs?.raised ?? 0)
  const total = bcl + offline
  const pct = target > 0 ? Math.min(100, Math.round((total / target) * 100)) : null

  return (
    <div className="ar-funding">
      <p className="ar-funding__total">
        <strong>{rm(total)}</strong> terkumpul{target > 0 ? ` daripada ${rm(target)} (${pct}%)` : ''}
      </p>
      {pct !== null ? (
        <div className="ar-funding__bar" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </div>
      ) : null}
      <p className="ar-funding__meta">
        Dalam talian (BeriSalam): {rm(bcl)} · Kutipan lain: {rm(offline)}
        {ownTarget <= 0 && bs?.target ? ' · Sasaran dari BeriSalam' : ''}
      </p>
      <p className="ar-funding__meta">
        {bs
          ? `Jumlah dan sasaran dikemas kini terus dari borang BeriSalam "${bs.title}".`
          : 'Borang ini belum dijumpai di BeriSalam, atau BeriSalam tidak dapat dihubungi sekarang.'}
      </p>
      {s?.webhookUrl ? (
        <details className="ar-funding__hook">
          <summary>Pilihan: senarai nama penderma (webhook)</summary>
          <p className="ar-funding__meta">Tidak perlu untuk jumlah terkumpul. Hanya jika mahu setiap derma tersenarai di &ldquo;Sumbangan diterima&rdquo;.</p>
          <ol>
            <li>Di BeriSalam (console.berisalam.com): buka borang kempen ini › tetapan Webhook.</li>
            <li>Tampal pautan di bawah sebagai Webhook URL, kemudian simpan.</li>
            <li>Setiap bayaran berjaya selepas itu akan masuk ke Sumbangan dalam talian dan dikira di sini.</li>
          </ol>
          <div className="ar-funding__url">
            <code>{s.webhookUrl}</code>
            <button
              type="button"
              className="btn btn--style-secondary btn--size-small"
              onClick={() => {
                void navigator.clipboard.writeText(s.webhookUrl!).then(() => setCopied(true))
              }}
            >
              {copied ? 'Disalin' : 'Salin'}
            </button>
          </div>
          <p className="ar-funding__meta">Pautan ini rahsia. Jangan kongsi di luar BeriSalam. Kutipan sebelum webhook disambung: isi di &ldquo;Kutipan lain&rdquo;.</p>
        </details>
      ) : null}
    </div>
  )
}
