'use client'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React, { useEffect, useState } from 'react'

type Summary = { total: number; count: number; webhookUrl: string | null }

const rm = (n: number) => `RM ${n.toLocaleString('ms-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

/**
 * campaigns.funding.status_view: live totals for this campaign (BCL payments + "Kutipan lain"),
 * and, for Super Admin / Admin, the webhook link to paste into the BCL form.
 */
export function FundingStatus() {
  const { id } = useDocumentInfo()
  const target = useFormFields(([f]) => Number(f['funding.target']?.value) || 0)
  const offline = useFormFields(([f]) => Number(f['funding.offline']?.value) || 0)
  const [s, setS] = useState<Summary | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let live = true
    fetch(`/api/bcl-payments/summary?campaign=${id ?? ''}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => live && setS(j))
      .catch(() => live && setS(null))
    return () => {
      live = false
    }
  }, [id])

  const bcl = s?.total ?? 0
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
        Dalam talian: {rm(bcl)} daripada {s?.count ?? 0} bayaran · Kutipan lain: {rm(offline)}
        {id ? (
          <>
            {' · '}
            <a href={`/admin/collections/bcl-payments?where[campaign][equals]=${id}`}>Lihat senarai bayaran</a>
          </>
        ) : null}
      </p>
      {s?.webhookUrl ? (
        <details className="ar-funding__hook">
          <summary>Sambung borang BeriSalam (webhook)</summary>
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
