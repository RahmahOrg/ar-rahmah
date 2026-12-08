import React from 'react'

const FONTS =
  'https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,600&family=Public+Sans:wght@400;600&display=swap'

/**
 * Loads the brand fonts (Newsreader + Public Sans) on every admin page, the login page included.
 * Registered as admin.components.providers; React 19 hoists these <link> tags into <head>.
 */
export function Fonts({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={FONTS} precedence="default" />
      {children}
    </>
  )
}

export default Fonts
