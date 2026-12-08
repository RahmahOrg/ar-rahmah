'use client'
import { useNav, usePreferences } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef } from 'react'

/**
 * Payload closes the side nav on every screen up to 1440px wide, so on most laptops the staff would only
 * see a hamburger. This keeps the nav open on screens wider than 1024px (unless the user closed it
 * themselves, which Payload saves as the "nav" preference). Phones and tablets keep the hamburger.
 * On tablets (<= 1024px) the open nav covers the page, so it also closes after every navigation
 * (Payload itself only does that below 768px).
 */
export function NavDesktop({ children }: { children?: React.ReactNode }) {
  const { hydrated, setNavOpen } = useNav()
  const { getPreference } = usePreferences()
  const done = useRef(false)
  const pathname = usePathname()
  const lastPath = useRef(pathname)

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    if (window.innerWidth <= 1024) setNavOpen(false)
  }, [pathname, setNavOpen])

  useEffect(() => {
    if (!hydrated || done.current) return
    done.current = true
    if (window.innerWidth <= 1024) return
    void (async () => {
      const pref = await getPreference<{ open?: boolean }>('nav')
      if (pref?.open !== false) setNavOpen(true)
    })()
  }, [hydrated, getPreference, setNavOpen])

  return <>{children}</>
}

export default NavDesktop
