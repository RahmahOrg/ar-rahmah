'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

/** Top of the side nav: the Ar Rahmah logo (to the dashboard), "Papan pemuka". "Lihat laman web" is in the top bar (ViewSite.tsx). */
export function NavLinks() {
  const pathname = usePathname()
  const onDashboard = pathname === '/admin' || pathname === '/admin/'
  return (
    <div className="ar-navlinks">
      <Link className="ar-navbrand" href="/admin" aria-label="Ar Rahmah Malaysia, papan pemuka">
        <img className="ar-navbrand__mark" src="/assets/logo-gold.png" alt="" width={36} height={36} />
        <span className="ar-navbrand__text">
          <span className="ar-navbrand__name">Ar Rahmah Malaysia</span>
          <span className="ar-navbrand__sub">Panel CMS</span>
        </span>
      </Link>
      <Link className={`ar-navlinks__link${onDashboard ? ' is-active' : ''}`} href="/admin" aria-current={onDashboard ? 'page' : undefined}>
        Papan pemuka
      </Link>
    </div>
  )
}

export default NavLinks
