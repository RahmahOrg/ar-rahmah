import React from 'react'

/** enquiries list (beforeListTable): download the enquiries as a CSV that opens in Excel. BUILD-NOTES §15. */
export function ExportEnquiries() {
  return (
    <div className="ar-export">
      <span>Muat turun untuk Excel:</span>
      <a className="btn btn--style-secondary btn--size-small" href="/api/enquiries/export" download>
        Semua pertanyaan
      </a>
      <a className="btn btn--style-secondary btn--size-small" href="/api/enquiries/export?status=Baharu" download>
        Baharu sahaja
      </a>
    </div>
  )
}
