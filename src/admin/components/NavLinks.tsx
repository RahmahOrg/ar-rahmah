'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

/** Top of the side nav: "Papan pemuka" and "Lihat laman web" (new tab). */
export function NavLinks() {
  const pathname = usePathname()
  const onDashboard = pathname === '/admin' || pathname === '/admin/'
  return (
    <div className="ar-navlinks">
      <Link className={`ar-navlinks__link${onDashboard ? ' is-active' : ''}`} href="/admin" aria-current={onDashboard ? 'page' : undefined}>
        Papan pemuka
      </Link>
      <a className="ar-navlinks__link" href="/" target="_blank" rel="noopener">
        Lihat laman web ↗
      </a>
    </div>
  )
}

export default NavLinks
