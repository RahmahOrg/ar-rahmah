import React from 'react'

/** Top bar, right side: "Panduan" opens the user manual PDF in a new tab (logged-in only, src/lib/panduan.ts). */
export function HelpButton() {
  return (
    <a className="ar-viewsite ar-help" href="/api/panduan/manual?lihat" target="_blank" rel="noopener" aria-label="Panduan pengguna (PDF, tab baharu)">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="10" cy="10" r="7.5" />
        <path d="M7.8 7.8a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.4v.4" strokeLinecap="round" />
        <circle cx="10" cy="14.2" r=".4" fill="currentColor" />
      </svg>
      <span>Panduan</span>
    </a>
  )
}

export default HelpButton
