'use client'
/* Admin-pasted HTML (already cleaned on save by src/lib/html-sanitize.ts), shown inside a Shadow DOM so its CSS
 * cannot restyle the site header/footer, and the site's CSS does not leak in (fonts and colour still inherit).
 * Server render: a declarative shadow root (<template shadowrootmode>), so it shows without JS.
 * Client: attach the shadow root if the browser did not, and refill it when the HTML changes (live preview). */
import { useEffect, useRef } from 'react'

const BASE = `<style>:host{display:block}img,video,iframe{max-width:100%}img{height:auto}*,*::before,*::after{box-sizing:border-box}</style>`

export function HtmlEmbed({ html, className, id }: { html: string; className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' })
    if (root.innerHTML !== BASE + html) root.innerHTML = BASE + html
  }, [html])
  return (
    <div
      ref={ref}
      id={id}
      className={className}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: `<template shadowrootmode="open">${BASE}${html}</template>` }}
    />
  )
}
