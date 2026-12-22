'use client'
import { useNav, usePreferences } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

/**
 * Payload closes the side nav on every screen up to 1440px wide, so on most laptops the staff would only
 * see a hamburger. This keeps the nav open on screens wider than 1024px (unless the user closed it
 * themselves, which Payload saves as the "nav" preference). Phones and tablets keep the hamburger.
 * On tablets (<= 1024px) the open nav covers the page, so it also closes after every navigation
 * (Payload itself only does that below 768px).
 * On those screens the open nav is a drawer (custom.scss); this also renders the dimmed backdrop behind it, which
 * closes the menu when tapped, and closes it on Escape.
 */
export function NavDesktop({ children }: { children?: React.ReactNode }) {
  const { hydrated, navOpen, setNavOpen } = useNav()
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

  const [small, setSmall] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px)')
    const update = () => setSmall(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!navOpen || !small) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNavOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navOpen, small, setNavOpen])

  return (
    <>
      {children}
      {navOpen && small ? (
        <button type="button" className="ar-nav-backdrop" aria-label="Tutup menu" tabIndex={-1} onClick={() => setNavOpen(false)} />
      ) : null}
    </>
  )
}

export default NavDesktop
