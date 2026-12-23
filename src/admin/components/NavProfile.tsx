'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'
import { initials, ROLE_LABEL, useProfile } from './useProfile'

/** Bottom of the side nav, above "Log keluar": who is logged in, with a link to "Profil saya" (/admin/account). */
export function NavProfile() {
  const { user, photoUrl } = useProfile()
  const pathname = usePathname()
  if (!user) return null
  const here = pathname?.startsWith('/admin/account')
  return (
    <Link href="/admin/account" className={`ar-navprofile${here ? ' is-active' : ''}`} aria-current={here ? 'page' : undefined}>
      {photoUrl ? (
        <img className="ar-navprofile__photo" src={photoUrl} alt="" width={40} height={40} />
      ) : (
        <span className="ar-navprofile__photo ar-navprofile__photo--initials" aria-hidden="true">
          {initials(user)}
        </span>
      )}
      <span className="ar-navprofile__text">
        <span className="ar-navprofile__name">{user.name || user.email}</span>
        <span className="ar-navprofile__sub">
          {ROLE_LABEL[user.role || ''] || 'Pengguna'} · <u>Profil saya</u>
        </span>
      </span>
    </Link>
  )
}

export default NavProfile
