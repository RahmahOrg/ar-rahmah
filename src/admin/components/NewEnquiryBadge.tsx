'use client'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Red number on "Pertanyaan Penaung" in the side nav: how many enquiries are still "Baharu". Checks every minute and
 * after every page change; Penulis gets 403 and sees nothing. The number is passed to CSS (custom.scss, #nav-enquiries).
 */
export function NewEnquiryBadge({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname()
  useEffect(() => {
    let live = true
    const root = document.documentElement
    const load = () =>
      fetch('/api/enquiries?where[status][equals]=Baharu&limit=0&depth=0', { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!live) return
          const n = Number(d?.totalDocs) || 0
          if (n > 0) {
            root.style.setProperty('--ar-enq-new', `"${n > 99 ? '99+' : n}"`)
            root.dataset.enqNew = String(n)
          } else {
            root.style.removeProperty('--ar-enq-new')
            delete root.dataset.enqNew
          }
        })
        .catch(() => {})
    load()
    const t = window.setInterval(load, 60_000)
    return () => {
      live = false
      window.clearInterval(t)
    }
  }, [pathname])
  return children
}

export default NewEnquiryBadge
