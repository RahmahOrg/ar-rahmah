/* YouTube links -> video id and the privacy-friendly embed URL (youtube-nocookie.com). Pure, client-safe. */

const ID = /^[A-Za-z0-9_-]{11}$/

/** Accepts watch?v=, youtu.be/, /shorts/, /embed/, /live/ links (or a bare 11-character id). */
export function youtubeId(input: string | null | undefined): string | null {
  const raw = String(input || '').trim()
  if (!raw) return null
  if (ID.test(raw)) return raw
  let u: URL
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^www\.|^m\./, '')
  let id: string | null = null
  if (host === 'youtu.be') id = u.pathname.split('/')[1] || null
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    id = u.searchParams.get('v')
    if (!id) {
      const m = /^\/(?:embed|shorts|live|v)\/([^/?#]+)/.exec(u.pathname)
      id = m ? m[1] : null
    }
  }
  return id && ID.test(id) ? id : null
}

export const youtubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`

export const YOUTUBE_INVALID = 'Pautan YouTube tidak sah. Salin pautan dari butang Kongsi di YouTube, cth. https://youtu.be/xxxxxxxxxxx'
