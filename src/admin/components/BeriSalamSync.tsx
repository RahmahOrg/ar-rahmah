'use client'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

type Form = { code: string; title: string; url: string; campaign: { id: number; title: string } | null }
type List = { ok: true; organisation: string; forms: Form[] } | { ok: false; error: string }
type Sync = { ok: true; created: string[]; closed: string[]; reopened: string[]; updated?: string[] } | { ok: false; error: string }

async function fetchList(fresh = false): Promise<List> {
  const r = await fetch(`/api/campaigns/berisalam-forms${fresh ? '?fresh=1' : ''}`, { credentials: 'include' }).catch(() => null)
  return r?.ok ? ((await r.json()) as List) : { ok: false, error: 'Senarai borang tidak dapat dimuatkan.' }
}

/** Box above the Kempen list: BeriSalam forms and their campaigns, plus "Segerakkan sekarang". */
export function BeriSalamSync() {
  const router = useRouter()
  const [list, setList] = useState<List | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    let live = true
    void fetchList().then((l) => live && setList(l))
    return () => {
      live = false
    }
  }, [])

  const sync = async () => {
    setBusy(true)
    setNote('')
    const r = await fetch('/api/campaigns/berisalam-sync', { method: 'POST', credentials: 'include' }).catch(() => null)
    const j = (r?.ok ? await r.json() : { ok: false, error: 'Gagal menyegerak.' }) as Sync
    if (j.ok) {
      const parts = [
        j.created.length ? `${j.created.length} kempen baharu` : '',
        j.closed.length ? `${j.closed.length} kempen ditamatkan` : '',
        j.reopened.length ? `${j.reopened.length} kempen dibuka semula` : '',
        j.updated?.length ? `${j.updated.length} kempen dikemas kini` : '',
      ].filter(Boolean)
      setNote(parts.length ? `Selesai: ${parts.join(', ')}.` : 'Selesai. Semua kempen sudah sama dengan BeriSalam.')
      router.refresh()
    } else {
      setNote(j.error)
    }
    setList(await fetchList(true))
    setBusy(false)
  }

  return (
    <div className="ar-berisalam">
      <div className="ar-berisalam__head">
        <div>
          <p className="ar-berisalam__title">Borang BeriSalam</p>
          <p className="ar-berisalam__meta">
            Cipta atau tutup borang di console.berisalam.com sahaja. Setiap borang aktif menjadi kempen di laman web secara
            automatik dalam masa 3 minit, dan borang yang ditutup menjadi kempen &ldquo;Tamat&rdquo;. Penerangan, gambar
            dan tarikh tutup borang mengisi ruangan kempen yang masih kosong; apa yang anda tulis di sini tidak ditimpa.
            Jumlah terkumpul dan sasaran diambil terus dari BeriSalam.
          </p>
        </div>
        <button type="button" className="btn btn--style-secondary btn--size-small" onClick={() => void sync()} disabled={busy}>
          {busy ? 'Menyegerak...' : 'Segerakkan sekarang'}
        </button>
      </div>
      {note ? <p className="ar-berisalam__note" role="status">{note}</p> : null}
      {!list ? (
        <p className="ar-berisalam__meta">Memuatkan senarai borang...</p>
      ) : !list.ok ? (
        <p className="ar-berisalam__meta">{list.error}</p>
      ) : list.forms.length === 0 ? (
        <p className="ar-berisalam__meta">Tiada borang aktif di BeriSalam.</p>
      ) : (
        <ul className="ar-berisalam__list">
          {list.forms.map((f) => (
            <li key={f.code}>
              <span className="ar-berisalam__label">Borang</span>
              <a href={f.url} target="_blank" rel="noreferrer">
                {f.title}
              </a>
              <span className="ar-berisalam__label">Kempen</span>
              {f.campaign ? (
                <a href={`/admin/collections/campaigns/${f.campaign.id}`}>{f.campaign.title}</a>
              ) : (
                <em>akan dicipta</em>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
