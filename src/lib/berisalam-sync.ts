/* Keep Kempen in step with BeriSalam (server only). BUILD-NOTES §16.
 *
 * The admin only creates or closes forms in BeriSalam. Every few minutes (task "berisalamSync") and on
 * "Segerakkan sekarang" in the Kempen list:
 * - an active BeriSalam form with no campaign gets a new, published campaign (title + form; target and total
 *   come live from BeriSalam, see getCampaignProgress);
 * - an active campaign whose form is no longer active in BeriSalam is set to "Tamat" (and marked
 *   berisalam_closed, so it opens again by itself if the form is switched back on);
 * - the form's description, picture and end date fill the campaign's empty fields (src/lib/berisalam-content.ts);
 * - nothing is changed when BeriSalam cannot be reached.
 * Campaigns that point at another host's form (pasted by hand) are left alone.
 */
import type { Payload } from 'payload'
import { parseBcl } from './bcl'
import { fetchBeriSalamForms, formCodeOf } from './berisalam'
import { contentFor, type ContentRow } from './berisalam-content'

export type SyncResult =
  | { ok: true; created: string[]; closed: string[]; reopened: string[]; updated: string[] }
  | { ok: false; error: string }

type Row = ContentRow & {
  id: number
  title?: string | null
  bcl_url?: string | null
  status?: string | null
  berisalam_closed?: boolean | null
  _status?: string | null
}

/** Hosts whose forms belong to this organisation (the domain BeriSalam serves its forms on). */
const ORG_HOSTS = (process.env.BERISALAM_FORM_HOSTS || 'arrahmahmalaysia.org')
  .split(',')
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean)

const hostOf = (bclUrl: string | null | undefined) => {
  const form = parseBcl(bclUrl)?.form
  return form ? new URL(form).host.toLowerCase() : null
}

let running: Promise<SyncResult> | null = null

/** Run one sync. Calls that arrive while one is running share its result (no double campaigns). */
export function syncBeriSalamCampaigns(payload: Payload): Promise<SyncResult> {
  if (!running) running = doSync(payload).finally(() => (running = null))
  return running
}

async function doSync(payload: Payload): Promise<SyncResult> {
  const list = await fetchBeriSalamForms({ fresh: true })
  if (!list.ok) return list

  const found = await payload.find({
    collection: 'campaigns',
    draft: true,
    depth: 0,
    pagination: false,
    overrideAccess: true,
    select: {
      title: true,
      bcl_url: true,
      status: true,
      berisalam_closed: true,
      _status: true,
      summary: true,
      body: true,
      cover: true,
      end_date: true,
      berisalam_src: true,
    },
  })
  const rows = found.docs as unknown as Row[]

  const hosts = new Set([...ORG_HOSTS, ...list.forms.map((f) => new URL(f.url).host.toLowerCase())])
  const active = new Map(list.forms.map((f) => [f.code.toLowerCase(), f]))
  const result = {
    ok: true as const,
    created: [] as string[],
    closed: [] as string[],
    reopened: [] as string[],
    updated: [] as string[],
  }
  const context = { berisalamSync: true }

  // Write a change to a campaign the same way the editor would see it: drafts stay drafts.
  const update = (r: Row, data: Record<string, unknown>) =>
    payload.update({ collection: 'campaigns', id: r.id, data, draft: r._status === 'draft', overrideAccess: true, context })

  // 1. New forms -> new published campaigns.
  for (const form of list.forms) {
    if (rows.some((r) => formCodeOf(r.bcl_url) === form.code.toLowerCase())) continue
    await payload.create({
      collection: 'campaigns',
      overrideAccess: true,
      draft: false,
      context,
      data: {
        title: form.title,
        status: 'Aktif',
        bcl_url: form.embed,
        funding: { show_progress: true },
        ...(await contentFor(payload, {}, form)),
        _status: 'published',
      },
    })
    result.created.push(form.title)
  }

  for (const r of rows) {
    const code = formCodeOf(r.bcl_url)
    const host = hostOf(r.bcl_url)
    if (!code || !host || !hosts.has(host)) continue
    const isActive = active.has(code)
    // 2. Form switched off in BeriSalam -> campaign ends.
    if (!isActive && r.status === 'Aktif') {
      await update(r, { status: 'Tamat', berisalam_closed: true })
      result.closed.push(r.title || `Kempen ${r.id}`)
    }
    // 3. Form switched back on -> reopen, but only campaigns that this sync closed.
    const reopen = isActive && r.status === 'Tamat' && r.berisalam_closed
    // 4. Description, picture and end date into the campaign's empty fields (one save with the reopen).
    // Only campaigns that are running (or reopening): one ended by hand is left exactly as staff left it.
    const content = isActive && (r.status === 'Aktif' || reopen) ? await contentFor(payload, r, active.get(code)!) : {}
    if (reopen) {
      await update(r, { status: 'Aktif', berisalam_closed: false, ...content })
      result.reopened.push(r.title || `Kempen ${r.id}`)
    } else if (Object.keys(content).length) {
      await update(r, content)
      // Only "berisalam_src" changed: bookkeeping, not worth reporting.
      if (Object.keys(content).some((k) => k !== 'berisalam_src')) result.updated.push(r.title || `Kempen ${r.id}`)
    }
  }

  if (result.created.length || result.closed.length || result.reopened.length || result.updated.length) {
    payload.logger.info({ msg: 'BeriSalam sync', ...result })
  }
  return result
}
