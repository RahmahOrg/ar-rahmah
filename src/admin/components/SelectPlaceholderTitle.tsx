'use client'
import React, { useEffect } from 'react'
import { PLACEHOLDER_TITLES } from '../../lib/new-draft-titles'

/**
 * New Berita / Kempen / Halaman drafts start with a placeholder title ("Kempen baharu", see lib/new-draft.ts).
 * When the title field still holds it, focusing the field selects the whole text, so typing replaces it
 * instead of adding to it ("Kempen baharuQurban…"). A provider, so it works on every edit screen.
 */
export function SelectPlaceholderTitle({ children }: { children?: React.ReactNode }) {
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const el = e.target
      if (!(el instanceof HTMLInputElement) || el.id !== 'field-title') return
      if (!PLACEHOLDER_TITLES.includes(el.value.trim())) return
      el.select()
      // A mouse click would put the caret back at the click point on mouseup; keep the selection instead.
      el.addEventListener('mouseup', (ev) => ev.preventDefault(), { once: true })
    }
    document.addEventListener('focusin', onFocus)
    return () => document.removeEventListener('focusin', onFocus)
  }, [])
  return <>{children}</>
}
