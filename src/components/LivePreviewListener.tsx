'use client'
import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/**
 * Rendered only in draft preview (see the frontend layout).
 * - Inside the admin's Live Preview iframe: re-renders the server components after every save/autosave.
 * - In a normal tab ("Lihat di laman"): a thin bar says drafts are showing, with a link back to the published page.
 */
export function LivePreviewListener() {
  const router = useRouter()
  const pathname = usePathname()
  const [inFrame, setInFrame] = useState<boolean | null>(null)

  useEffect(() => {
    let framed = true
    try {
      framed = window.self !== window.top
    } catch {
      framed = true
    }
    // Decided after mount (server cannot know); avoids a bar flashing inside the admin iframe.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInFrame(framed)
  }, [])

  // After a refresh React may insert new sections that motion.js never observed (they would stay at their
  // hidden start state). In preview, just show every reveal target.
  useEffect(() => {
    const SEL = '[data-reveal]:not(.is-in), [data-reveal-image]:not(.is-in), [data-stagger]:not(.is-in), [data-grow]:not(.is-in)'
    let t: ReturnType<typeof setTimeout> | undefined
    const reveal = () => document.querySelectorAll(SEL).forEach((el) => el.classList.add('is-in'))
    const mo = new MutationObserver(() => {
      clearTimeout(t)
      t = setTimeout(reveal, 60)
    })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      clearTimeout(t)
      mo.disconnect()
    }
  }, [])

  return (
    <>
      <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={typeof window === 'undefined' ? '' : window.location.origin} />
      {inFrame === false ? (
        <p className="mock-bar preview-bar" role="status">
          <b>Pratonton draf.</b> Anda melihat kandungan yang belum diterbitkan.{' '}
          <a href={`/next/exit-preview?path=${encodeURIComponent(pathname || '/')}`}>Keluar pratonton</a>
        </p>
      ) : null}
    </>
  )
}
