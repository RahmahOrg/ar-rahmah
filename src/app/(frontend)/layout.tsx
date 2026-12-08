import type { Metadata } from 'next'
import Script from 'next/script'
import React from 'react'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { inPreview } from '@/lib/content'
import './styles/style.css' // @imports ./tokens.css and ./base.css (copied unchanged from the static site)

export const metadata: Metadata = {
  title: 'Pertubuhan Ar Rahmah Malaysia',
  description: 'Dakwah, pendidikan dan kebajikan untuk anak-anak mualaf dan masyarakat pedalaman di Utara Thailand sejak 2013.',
  icons: { icon: '/assets/logo.png' },
}

// Adds html.js before paint so motion start states apply; removed again if motion.js never arrives.
const JS_CLASS = "(function(d){d.classList.add('js');setTimeout(function(){if(!window.__motion)d.classList.remove('js')},3000)})(document.documentElement)"

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  // Draft preview (admin only): refresh on save inside Live Preview, and a "Pratonton draf" bar in a normal tab.
  const preview = await inPreview()
  return (
    <html lang="ms" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,600&family=Public+Sans:wght@400;600&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: JS_CLASS }} />
      </head>
      <body>
        {preview ? <LivePreviewListener /> : null}
        {children}
        <Script src="/ui.js" strategy="afterInteractive" />
        <Script src="/motion.js" strategy="afterInteractive" />
      </body>
    </html>
  )
}
