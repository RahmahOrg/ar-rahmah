import { describe, expect, it } from 'vitest'
import { cleanCss, safeUrl, sanitizeHtml } from '@/lib/html-sanitize'

describe('sanitizeHtml', () => {
  it('keeps layout, text, tables, pictures, links and <style>', async () => {
    const r = await sanitizeHtml(
      '<style>.hero{color:red;background:url(/a.jpg)}</style><section class="hero" data-x="1"><h1>Tajuk</h1><p>Teks <b>tebal</b> <a href="https://a.my" target="_blank">pautan</a></p>' +
        '<img src="https://x.my/a.jpg" alt="A" width="300"><table><tr><td colspan="2">1</td></tr></table></section>',
    )
    expect(r.html).toContain('<style>.hero{color:red;background:url(/a.jpg)}</style>')
    expect(r.html).toContain('<section class="hero" data-x="1">')
    expect(r.html).toContain('<a href="https://a.my" target="_blank" rel="noopener noreferrer">')
    expect(r.html).toContain('<img src="https://x.my/a.jpg" alt="A" width="300">')
    expect(r.html).toContain('<td colspan="2">1</td>')
    expect(r.removed).toEqual([])
  })

  it('removes scripts, event handlers, forms and javascript: links', async () => {
    const r = await sanitizeHtml(
      '<p onclick="steal()">Hai</p><script>alert(1)</script><a href="javascript:alert(1)">x</a><a href=" java\tscript:alert(1)">y</a>' +
        '<form action="/x"><input name="p"></form><img src="x" onerror="alert(1)"><svg onload="alert(1)"></svg>',
    )
    expect(r.html).not.toMatch(/script|onclick|onerror|onload|<form|<input|<svg|alert/i)
    expect(r.html).toContain('<p>Hai</p>')
    expect(r.html).toContain('<a>x</a>')
    expect(r.removed).toEqual(expect.arrayContaining(['<script>', 'on…', 'href=…', '<form>', '<svg>']))
  })

  it('keeps a whole document: head styles + body, drops head scripts and links', async () => {
    const r = await sanitizeHtml(
      '<!DOCTYPE html><html><head><title>T</title><link rel="stylesheet" href="https://evil/x.css"><style>body{margin:0}</style><script>x()</script></head><body><div>Isi</div></body></html>',
    )
    expect(r.html).toBe('<style>body{margin:0}</style>\n<div>Isi</div>')
  })

  it('allows YouTube and Google Maps iframes only', async () => {
    const r = await sanitizeHtml(
      '<iframe src="https://www.youtube-nocookie.com/embed/abc" allowfullscreen></iframe><iframe src="https://evil.example/x"></iframe><iframe src="https://www.google.com/maps/embed?pb=1"></iframe>',
    )
    expect(r.html).toContain('youtube-nocookie.com/embed/abc')
    expect(r.html).toContain('google.com/maps/embed')
    expect(r.html).not.toContain('evil.example')
    expect(r.html).toContain('loading="lazy"')
  })

  it('accepts base64 raster pictures but not SVG or HTML data URLs', async () => {
    const r = await sanitizeHtml('<img src="data:image/png;base64,iVBORw0KGgo="><img src="data:image/svg+xml;base64,PHN2Zz4="><a href="data:text/html,hi">h</a>')
    expect(r.html).toContain('data:image/png;base64,iVBORw0KGgo=')
    expect(r.html).not.toContain('svg+xml')
    expect(r.html).not.toContain('text/html')
  })

  it('keeps the content of unknown wrappers', async () => {
    const r = await sanitizeHtml('<center><font color="red">Teks</font></center>')
    expect(r.html).toBe('Teks')
  })

  it('returns empty for empty input', async () => {
    expect((await sanitizeHtml('  ')).html).toBe('')
    expect((await sanitizeHtml(null)).html).toBe('')
  })
})

describe('cleanCss and safeUrl', () => {
  it('drops @import, expression() and unsafe url()', () => {
    const removed: string[] = []
    const css = cleanCss('@import url(https://x/y.css); a{width:expression(alert(1));background:url(javascript:alert(1))} b{background:url("data:image/png;base64,AA==")}', removed)
    expect(css).not.toMatch(/@import|expression|javascript/i)
    expect(css).toContain('url("data:image/png;base64,AA==")')
    expect(removed).toEqual(expect.arrayContaining(['@import', 'CSS berbahaya']))
  })

  it('checks link and media addresses', () => {
    expect(safeUrl('/kempen', 'link')).toBe(true)
    expect(safeUrl('#borang', 'link')).toBe(true)
    expect(safeUrl('mailto:a@b.my', 'link')).toBe(true)
    expect(safeUrl('tel:+60123', 'link')).toBe(true)
    expect(safeUrl('JaVaScRiPt:alert(1)', 'link')).toBe(false)
    expect(safeUrl('data:image/jpeg;base64,AA', 'media')).toBe(true)
    expect(safeUrl('data:image/jpeg;base64,AA', 'link')).toBe(false)
  })
})
