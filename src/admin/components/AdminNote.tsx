import React from 'react'

type Props = { text?: string; href?: string; linkText?: string }

/** A small read-only info box inside a form (ui field). */
export function AdminNote({ text, href, linkText }: Props) {
  return (
    <div className="ar-note" role="note">
      <span>{text}</span>
      {href ? (
        <a className="ar-note__link" href={href}>
          {linkText || 'Buka'} →
        </a>
      ) : null}
    </div>
  )
}

export default AdminNote
