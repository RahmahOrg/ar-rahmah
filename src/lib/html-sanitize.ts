/* Clean HTML that admins paste into the "HTML sendiri" block or a page in "HTML penuh" mode (BUILD-NOTES §19).
 * Server only (jsdom). Allow-list: layout, text, tables, pictures, links, <style> and a few video/map iframes.
 * Removed: <script>, event handlers (onclick…), forms, javascript:/data: links, unknown iframes, <link>/<meta>/<base>.
 * The site renders the result inside a Shadow DOM (components/HtmlEmbed.tsx), so its CSS cannot restyle the site. */

/** Max size after cleaning. A full page with inline (base64) pictures can be ~2 MB. */
export const HTML_MAX_BYTES = 3 * 1024 * 1024

const ALLOWED_TAGS = new Set(
  (
    'a abbr address article aside b bdi bdo blockquote br button caption cite code col colgroup data dd del details dfn div dl dt ' +
    'em figcaption figure footer h1 h2 h3 h4 h5 h6 header hgroup hr i iframe img ins kbd li main mark nav ol p picture pre q s samp ' +
    'section small source span strong style sub summary sup table tbody td tfoot th thead time tr u ul var video wbr'
  ).split(' '),
)
/** Dropped together with everything inside them. */
const DROP_WITH_CONTENT = new Set(
  'script noscript template object embed applet frame frameset form input select textarea option meta link base title head svg math canvas audio track portal'.split(' '),
)
const GLOBAL_ATTRS = new Set('class id title lang dir role hidden style tabindex'.split(' '))
const TAG_ATTRS: Record<string, string[]> = {
  a: ['href', 'target', 'rel', 'name', 'download'],
  img: ['src', 'srcset', 'sizes', 'alt', 'width', 'height', 'loading', 'decoding'],
  source: ['src', 'srcset', 'sizes', 'media', 'type'],
  video: ['src', 'poster', 'controls', 'muted', 'loop', 'playsinline', 'autoplay', 'width', 'height', 'preload'],
  iframe: ['src', 'width', 'height', 'title', 'allow', 'allowfullscreen', 'loading', 'referrerpolicy'],
  td: ['colspan', 'rowspan', 'headers'],
  th: ['colspan', 'rowspan', 'headers', 'scope', 'abbr'],
  col: ['span'],
  colgroup: ['span'],
  ol: ['start', 'reversed', 'type'],
  li: ['value'],
  time: ['datetime'],
  data: ['value'],
  details: ['open'],
  blockquote: ['cite'],
  q: ['cite'],
  del: ['cite', 'datetime'],
  ins: ['cite', 'datetime'],
  button: ['type'],
}
const IFRAME_HOSTS = ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.google.com', 'maps.google.com']
const URL_ATTRS = new Set(['href', 'src', 'poster', 'cite'])

export type SanitizeResult = { html: string; removed: string[] }

/** A link or picture address that is safe: http(s), mailto, tel, relative, #anchor; data: only for raster pictures. */
export function safeUrl(raw: string, kind: 'link' | 'media'): boolean {
  // Browsers ignore control characters and spaces inside the scheme ("java\tscript:"), so drop them before checking.
  const v = raw.replace(/[\u0000-\u0020\u007f-\u009f]+/g, '').toLowerCase()
  if (v === '' || v.startsWith('#') || v.startsWith('/') || v.startsWith('?') || v.startsWith('./') || v.startsWith('../')) return true
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(v)?.[1]
  if (!scheme) return true // relative path like "foto.jpg"
  if (scheme === 'http' || scheme === 'https') return true
  if (kind === 'link') return scheme === 'mailto' || scheme === 'tel'
  return scheme === 'data' && /^data:image\/(png|jpe?g|gif|webp|avif);base64,/.test(v)
}

/** CSS from a style attribute or <style>: no script-like constructs, no @import, url() only to safe addresses. */
export function cleanCss(css: string, removed: string[]): string {
  let out = css.replace(/\/\*[\s\S]*?\*\//g, '')
  out = out.replace(/@import[^;]*;?/gi, () => (removed.push('@import'), ''))
  out = out.replace(/expression\s*\(|-moz-binding|behaviou?r\s*:|javascript:|vbscript:/gi, () => (removed.push('CSS berbahaya'), ''))
  out = out.replace(/url\(\s*(['"]?)(.*?)\1\s*\)/gi, (m, _q, u: string) => {
    if (safeUrl(u, 'media')) return m
    removed.push('url() CSS')
    return 'none'
  })
  return out
}

function iframeOk(src: string): boolean {
  try {
    const u = new URL(src)
    if (u.protocol !== 'https:') return false
    if (!IFRAME_HOSTS.includes(u.hostname)) return false
    if (u.hostname.endsWith('google.com')) return u.pathname.startsWith('/maps/embed') || u.pathname.startsWith('/maps')
    return true
  } catch {
    return false
  }
}

/**
 * Clean pasted HTML. A whole document is accepted: its <head> <style> blocks and its <body> are kept.
 * `removed` lists what was taken out (shown to the admin after saving, and handy in tests).
 */
export async function sanitizeHtml(input: string | null | undefined): Promise<SanitizeResult> {
  const removed: string[] = []
  const src = (input ?? '').trim()
  if (!src) return { html: '', removed }
  const { JSDOM } = await import('jsdom')
  const doc = new JSDOM(`<!DOCTYPE html><html><head></head><body></body></html>`).window.document
  // Parse as a full document so <html>/<head>/<body> pastes work; a fragment lands in <body>.
  const parsed = new JSDOM(src).window.document
  const out = doc.body
  // Keep <style> from the head (a designer's page usually has its CSS there).
  for (const st of Array.from(parsed.head.querySelectorAll('style'))) {
    const s = doc.createElement('style')
    s.textContent = cleanCss(st.textContent || '', removed)
    out.appendChild(s)
    out.appendChild(doc.createTextNode('\n'))
  }
  if (parsed.head.querySelector('script, link, meta[http-equiv], base')) removed.push('<head> script/link')

  const walk = (from: ParentNode, to: ParentNode) => {
    for (const node of Array.from(from.childNodes)) {
      if (node.nodeType === 3) {
        to.appendChild(doc.createTextNode(node.textContent || ''))
        continue
      }
      if (node.nodeType !== 1) continue // comments, processing instructions
      const el = node as Element
      const tag = el.tagName.toLowerCase()
      if (DROP_WITH_CONTENT.has(tag)) {
        removed.push(`<${tag}>`)
        continue
      }
      if (!ALLOWED_TAGS.has(tag)) {
        // Unknown wrapper (e.g. <font>, <center>, custom elements): keep its content, drop the tag.
        removed.push(`<${tag}>`)
        walk(el, to)
        continue
      }
      if (tag === 'iframe' && !iframeOk(el.getAttribute('src') || '')) {
        removed.push('iframe')
        continue
      }
      const copy = doc.createElement(tag)
      const allowed = TAG_ATTRS[tag] ?? []
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase()
        const ok = GLOBAL_ATTRS.has(name) || allowed.includes(name) || name.startsWith('aria-') || /^data-[a-z0-9-]+$/.test(name)
        if (!ok) {
          removed.push(name.startsWith('on') ? 'on…' : name)
          continue
        }
        let value = attr.value
        if (URL_ATTRS.has(name) && !safeUrl(value, tag === 'a' ? 'link' : 'media')) {
          removed.push(`${name}=…`)
          continue
        }
        if (name === 'srcset' && value.split(',').some((c) => !safeUrl(c.trim().split(/\s+/)[0] || '', 'media'))) {
          removed.push('srcset')
          continue
        }
        if (name === 'style') value = cleanCss(value, removed)
        copy.setAttribute(name, value)
      }
      if (tag === 'a' && copy.getAttribute('target') === '_blank') copy.setAttribute('rel', 'noopener noreferrer')
      if (tag === 'iframe') {
        copy.setAttribute('loading', copy.getAttribute('loading') || 'lazy')
        copy.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
      }
      if (tag === 'style') {
        copy.textContent = cleanCss(el.textContent || '', removed)
      } else {
        walk(el, copy)
      }
      to.appendChild(copy)
    }
  }
  walk(parsed.body, out)
  return { html: out.innerHTML.trim(), removed: [...new Set(removed)] }
}
