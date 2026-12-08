import React from 'react'

/** Login page logo: the Ar Rahmah mark + name in Newsreader + a small "CMS" line. */
export function Logo() {
  return (
    <div className="ar-logo">
      <img className="ar-logo__mark" src="/assets/logo.png" alt="" width={72} height={72} />
      <div className="ar-logo__text">
        <span className="ar-logo__name">Ar Rahmah Malaysia</span>
        <span className="ar-logo__sub">Sistem Pengurusan Kandungan</span>
      </div>
    </div>
  )
}

export default Logo
