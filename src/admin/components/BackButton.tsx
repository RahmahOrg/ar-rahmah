'use client'
import { useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

/** Collection labels here are plain Malay strings (or { en: '…' } objects). */
const labelText = (l: unknown): string =>
  typeof l === 'string' ? l : l && typeof l === 'object' ? String(Object.values(l as Record<string, string>)[0] ?? 'senarai') : 'senarai'

type Target = { href: string; label: string } | null

/**
 * "← Kembali" in the top bar, where Payload's breadcrumb was (hidden in custom.scss). Goes one level up, not back in
 * browser history (that jumps oddly after saving): document -> its list, list / global / profile -> Papan pemuka.
 * Rendered as a provider and placed into .app-header__step-nav-wrapper with a portal.
 */
export function BackButton({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname() || ''
  const { config } = useConfig()
  const [slot, setSlot] = useState<Element | null>(null)

  useEffect(() => {
    const find = () => setSlot(document.querySelector('.app-header__step-nav-wrapper'))
    find()
    const t = window.setTimeout(find, 300)
    return () => window.clearTimeout(t)
  }, [pathname])

  const admin = config.routes?.admin || '/admin'
  const rest = pathname.startsWith(admin) ? pathname.slice(admin.length).split('/').filter(Boolean) : []
  let target: Target = null
  if (rest[0] === 'collections' && rest[1]) {
    if (rest.length >= 3) {
      const c = config.collections.find((x) => x.slug === rest[1])
      const label = c ? labelText(c.labels.plural) : 'senarai'
      // .../123/versions/abc -> the document; .../123 or /create -> the list
      target = rest.length >= 4 ? { href: `${admin}/collections/${rest[1]}/${rest[2]}`, label: 'dokumen' } : { href: `${admin}/collections/${rest[1]}`, label }
    } else target = { href: admin, label: 'Papan pemuka' }
  } else if (rest[0] === 'globals' && rest[1]) {
    target = rest.length >= 3 ? { href: `${admin}/globals/${rest[1]}`, label: 'halaman' } : { href: admin, label: 'Papan pemuka' }
  } else if (rest.length) target = { href: admin, label: 'Papan pemuka' }

  return (
    <>
      {children}
      {slot && target
        ? createPortal(
            <Link className="ar-back" href={target.href}>
              <span aria-hidden="true">←</span> Kembali <span className="ar-back__to">ke {target.label}</span>
            </Link>,
            slot,
          )
        : null}
    </>
  )
}

export default BackButton
