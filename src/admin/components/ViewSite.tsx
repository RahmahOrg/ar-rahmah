import React from 'react'

/** Top bar, right side: opens the public website in a new tab (admin.components.actions). */
export function ViewSite() {
  return (
    <a className="ar-viewsite" href="/" target="_blank" rel="noopener" aria-label="Lihat laman web (tab baharu)">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="10" cy="10" r="7.5" />
        <path d="M2.5 10h15M10 2.5c2 2.2 3 4.7 3 7.5s-1 5.3-3 7.5c-2-2.2-3-4.7-3-7.5s1-5.3 3-7.5z" />
      </svg>
      <span>
        Lihat <span className="ar-viewsite__long">laman web</span>
      </span>
      <span aria-hidden="true">↗</span>
    </a>
  )
}

export default ViewSite
