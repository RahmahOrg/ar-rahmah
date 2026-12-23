'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

type Item = { id: number; name: string; tier?: string | null; createdAt: string }

const MONTHS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis']

/** "Baru tadi", "5 minit lalu", "3 jam lalu", else "22 Nov". */
function ago(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 90) return 'Baru tadi'
  if (s < 3600) return `${Math.round(s / 60)} minit lalu`
  if (s < 86400) return `${Math.round(s / 3600)} jam lalu`
  const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

/**
 * Top bar bell (admin.components.actions): red number = Penaung enquiries still "Baharu"; opens a short list of the
 * newest. Checks every minute and after every page change. Penulis gets 403 from the API and sees no bell.
 */
export function NotificationBell() {
  const pathname = usePathname()
  const [items, setItems] = useState<Item[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let live = true
    const load = () =>
      fetch('/api/enquiries?where[status][equals]=Baharu&sort=-createdAt&limit=5&depth=0', { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!live || !d) return
          setItems(d.docs ?? [])
          setTotal(Number(d.totalDocs) || 0)
        })
        .catch(() => {})
    load()
    const t = window.setInterval(load, 60_000)
    return () => {
      live = false
      window.clearInterval(t)
    }
  }, [pathname])

  // Close after navigating, on Escape, or on a click outside.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  if (total === null) return null
  const label = total ? `${total} pertanyaan baharu` : 'Tiada pertanyaan baharu'
  return (
    <div className="ar-bell" ref={box}>
      <button type="button" className="ar-bell__btn" aria-expanded={open} aria-haspopup="true" aria-label={`Makluman: ${label}`} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M5 8.5a5 5 0 0 1 10 0c0 3.6 1.4 5 1.9 5.5H3.1C3.6 13.5 5 12.1 5 8.5z" strokeLinejoin="round" />
          <path d="M8.2 16.5a1.9 1.9 0 0 0 3.6 0" strokeLinecap="round" />
        </svg>
        {total ? <span className="ar-bell__count">{total > 99 ? '99+' : total}</span> : null}
      </button>
      {open ? (
        <div className="ar-bell__panel" role="dialog" aria-label="Makluman">
          <p className="ar-bell__head">Pertanyaan Penaung baharu</p>
          {items.length ? (
            <ul className="ar-bell__list">
              {items.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/collections/enquiries/${e.id}`} className="ar-bell__item">
                    <span className="ar-bell__dot" aria-hidden="true" />
                    <span className="ar-bell__text">
                      <span className="ar-bell__name">{e.name}</span>
                      <span className="ar-bell__meta">
                        {e.tier ? `${e.tier} · ` : ''}
                        {ago(e.createdAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ar-bell__empty">Tiada pertanyaan baharu. Semua sudah dihubungi.</p>
          )}
          <Link className="ar-bell__all" href="/admin/collections/enquiries?where[status][equals]=Baharu">
            Lihat semua{total ? ` (${total})` : ''} →
          </Link>
        </div>
      ) : null}
    </div>
  )
}

export default NotificationBell
