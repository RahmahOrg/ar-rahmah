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
        <svg className="ar-navlinks__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M3 9.2 10 3.5l7 5.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 8v8.5h3.6v-4.6h2.8v4.6H15V8" strokeLinejoin="round" />
        </svg>
        Papan pemuka
      </Link>
    </div>
  )
}

export default NavLinks
