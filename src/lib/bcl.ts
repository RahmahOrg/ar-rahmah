/* BCL (bcl.my, payments by Bayarcash) form links. Pure helpers, safe on server and client.
 *
 * Every BCL form has a normal link  https://<subdomain or custom domain>/form/<slug>
 * and an embed link                 https://<subdomain or custom domain>/embed/form/<slug>
 * The admin may paste either one, or the whole two-line embed code from BCL (Payments › Forms › Edit › Embed Code).
 */

export type BclLinks = { embed: string; form: string }

const PATH_RE = /^\/(?:embed\/)?form\/([A-Za-z0-9][A-Za-z0-9._-]*)\/?$/

/** Parse anything the admin pasted. Returns both links, or null when it is not a BCL form link. */
export function parseBcl(input: string | null | undefined): BclLinks | null {
  let raw = String(input || '').trim()
  if (!raw) return null
  // The whole embed code: take the data-url.
  const fromCode = /data-url\s*=\s*["']([^"']+)["']/i.exec(raw)
  if (fromCode) raw = fromCode[1].trim()
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`
  let u: URL
  try {
    u = new URL(raw)
  } catch {
    return null
  }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return null
  const m = PATH_RE.exec(u.pathname)
  if (!m) return null
  const origin = `https://${u.host.toLowerCase()}`
  return { embed: `${origin}/embed/form/${m[1]}`, form: `${origin}/form/${m[1]}` }
}

/** Normalised embed link (…/embed/form/<slug>), or null. */
export const bclEmbedUrl = (input: string | null | undefined) => parseBcl(input)?.embed ?? null

/** Normal form link (…/form/<slug>) for the "Buka borang sumbangan" fallback button, or null. */
export const bclFormUrl = (input: string | null | undefined) => parseBcl(input)?.form ?? null

export const BCL_INVALID =
  'Pautan borang tidak sah. Tampal kod embed dari BeriSalam, atau pautan borang seperti https://arrahmahmalaysia.org/form/nama-borang.'
