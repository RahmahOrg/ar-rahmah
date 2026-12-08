/* Idempotent seed. Run: pnpm seed   (add -- --force to overwrite existing content with the defaults)
 *
 * - Uploads photos from src/seed/assets into "media" (matched by alt text, never duplicated).
 * - Fills every global (skips a global that already has content unless --force).
 * - Creates collection docs that are missing (matched by a natural key); --force also updates them.
 * - Creates the Super Admin admin@arrahmah.local / demo1234 (+ editor/penulis demo accounts).
 * - Creates the 5 system pages from the (old, now hidden) content globals: src/seed/system-pages.ts.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import * as D from './data'
import { DEFAULT_FOOTER, DEFAULT_HEADER } from '../lib/nav-defaults'
import { migrateToBlocks } from './system-pages'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const FORCE = process.argv.includes('--force') || process.env.SEED_FORCE === '1'

const log = (...a: unknown[]) => console.log('[seed]', ...a)

/* ---------- lexical ---------- */
function lexical(text: string) {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paras.map((p) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        textStyle: '',
        children: p.split('\n').flatMap((line, i) => [
          ...(i > 0 ? [{ type: 'linebreak', version: 1 }] : []),
          { type: 'text', text: line, format: 0, style: '', mode: 'normal', detail: 0, version: 1 },
        ]),
      })),
    },
  }
}

/* ---------- media ---------- */
const mediaIds = new Map<string, number>()
async function media(payload: Payload, key: string): Promise<number> {
  const cached = mediaIds.get(key)
  if (cached) return cached
  const alt = D.IMAGES[key]
  if (!alt) throw new Error(`No alt for image ${key}`)
  const found = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1, depth: 0 })
  let id = found.docs[0]?.id as number | undefined
  if (!id) {
    const file = D.IMAGE_FILES[key] || key
    const doc = await payload.create({ collection: 'media', data: { alt }, filePath: path.join(dirname, 'assets', file) })
    id = doc.id as number
    log('media +', file, `(${alt})`)
  }
  mediaIds.set(key, id)
  return id
}

/* ---------- helpers ---------- */
type Slug = Parameters<Payload['find']>[0]['collection']
async function upsert(payload: Payload, collection: Slug, where: Record<string, unknown>, data: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  const found = await payload.find({ collection, where: where as never, limit: 1, depth: 0, draft: true } as never)
  const existing = found.docs[0] as { id: number } | undefined
  if (existing) {
    if (FORCE) {
      await payload.update({ collection, id: existing.id, data: data as never, ...extra } as never)
      log(collection, '~', JSON.stringify(where))
    }
    return existing.id
  }
  const doc = (await payload.create({ collection, data: data as never, ...extra } as never)) as { id: number }
  log(collection, '+', JSON.stringify(where))
  return doc.id
}

type GSlug = Parameters<Payload['findGlobal']>[0]['slug']
async function setGlobal(payload: Payload, slug: GSlug, probe: string, data: Record<string, unknown>) {
  const cur = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Record<string, unknown>
  const v = cur?.[probe]
  if ((Array.isArray(v) ? v.length : v) && !FORCE) {
    log('global', slug, 'already filled, skipped')
    return
  }
  await payload.updateGlobal({ slug, data: { ...data, _status: 'published' } as never })
  log('global', slug, FORCE ? 'written (force)' : 'written')
}

/**
 * Globals got drafts + autosave on 2026-12-08. The public site reads the published copy, so make sure each global's
 * current content is marked published (this also writes its first version). Safe to re-run: published ones are skipped.
 */
const PUBLIC_GLOBALS: GSlug[] = ['site-settings', 'home-page', 'stats', 'donation', 'programmes', 'penaung-page', 'transparency', 'ajk-page', 'navigation']
async function publishGlobals(payload: Payload) {
  for (const slug of PUBLIC_GLOBALS) {
    const cur = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Record<string, unknown>
    if (cur?._status === 'published') continue
    const { id: _id, globalType: _t, createdAt: _c, updatedAt: _u, ...data } = cur || {}
    await payload.updateGlobal({ slug, data: { ...data, _status: 'published' } as never })
    log('global', slug, 'published (current content kept)')
  }
}

/* ---------- run ---------- */
async function run() {
  const payload = await getPayload({ config })
  log(FORCE ? 'FORCE mode: existing content is overwritten' : 'safe mode: existing content is kept')

  // users
  for (const u of D.users) {
    const found = await payload.find({ collection: 'users', where: { email: { equals: u.email } }, limit: 1 })
    if (found.docs[0]) {
      if (FORCE) await payload.update({ collection: 'users', id: found.docs[0].id, data: { name: u.name, role: u.role, password: u.password } })
      continue
    }
    await payload.create({ collection: 'users', data: u })
    log('user +', u.email, u.role)
  }

  // globals
  const s = D.siteSettings
  await setGlobal(payload, 'site-settings', 'hero_title', {
    ...s,
    hero_image: await media(payload, s.hero_image),
    chair_photo: await media(payload, s.chair_photo),
  })
  await setGlobal(payload, 'home-page', 'news_title', D.homePage)
  await setGlobal(payload, 'stats', 'students', D.stats)
  await setGlobal(payload, 'donation', 'heading', D.donation)
  await setGlobal(payload, 'programmes', 'heading', {
    ...D.programmes,
    items: await Promise.all(D.programmes.items.map(async (it) => ({ ...it, photo: await media(payload, it.photo) }))),
  })
  await setGlobal(payload, 'penaung-page', 'hero_title', { ...D.penaungPage, hero_photo: await media(payload, D.penaungPage.hero_photo) })
  await setGlobal(payload, 'transparency', 'page_title', D.transparency)
  await setGlobal(payload, 'ajk-page', 'title', D.ajkPage)
  await setGlobal(payload, 'navigation', 'header', { header: DEFAULT_HEADER, footer: DEFAULT_FOOTER })
  await publishGlobals(payload)

  // collections
  for (const c of D.centres) await upsert(payload, 'centres', { name: { equals: c.name } }, c)
  for (const x of D.spending) await upsert(payload, 'spending', { year: { equals: x.year } }, x)
  for (const r of D.reports) await upsert(payload, 'reports', { title: { equals: r.title } }, r)
  for (const t of D.tiers) await upsert(payload, 'tiers', { name: { equals: t.name } }, t)
  for (const m of D.committee)
    await upsert(payload, 'committee', { name: { equals: m.name } }, { ...m, photo: await media(payload, m.photo) })

  for (const n of D.news) {
    const data = {
      legacy_id: n.legacy_id,
      title: n.title,
      category: n.category,
      date: `${n.date}T04:00:00.000Z`, // noon in Malaysia, so the day never shifts
      author: n.author,
      image: await media(payload, n.image),
      summary: n.summary,
      body: lexical(n.body),
      _status: n.status,
    }
    await upsert(payload, 'news', { title: { equals: n.title } }, data, { draft: n.status === 'draft' })
  }

  for (const e of D.enquiries) {
    const { date, ...rest } = e
    await upsert(payload, 'enquiries', { email: { equals: e.email } }, { ...rest, createdAt: `${date}T02:00:00.000Z` })
  }

  // Kempen (drag order = seed order). The test campaign stays a draft forever.
  for (const c of D.campaigns) {
    const { cover, body, draft, ...rest } = c
    const data = { ...rest, cover: await media(payload, cover), body: lexical(body), bcl_url: c.bcl_url || null, _status: draft ? 'draft' : 'published' }
    await upsert(payload, 'campaigns', { title: { equals: c.title } }, data, { draft: Boolean(draft) })
  }

  // Halaman: an example page built from blocks (/hubungi)
  {
    const p = D.contactPage
    const wa = `https://wa.me/${D.siteSettings.whatsapp}`
    const data = {
      title: p.title,
      slug: p.slug,
      meta_description: p.meta_description,
      layout: [
        {
          blockType: 'hero',
          heading: p.hero.heading,
          text: p.hero.text,
          image: await media(payload, p.hero.image),
          buttons: [
            { label: 'WhatsApp kami', style: 'gold', link_type: 'custom', url: wa },
            { label: 'Telefon pejabat', style: 'line', link_type: 'custom', url: 'tel:+60124758876' },
          ],
        },
        { blockType: 'text', heading: p.office.heading, body: lexical(p.office.body) },
        { blockType: 'faq', heading: 'Soalan lazim', items: p.faq },
        {
          blockType: 'cta',
          heading: p.cta.heading,
          text: p.cta.text,
          buttons: [
            { label: 'Sumbang sekarang', style: 'gold', link_type: 'custom', url: '/#sumbang' },
            { label: 'Lihat kempen', style: 'line', link_type: 'kempen' },
          ],
        },
      ],
      _status: 'published',
    }
    await upsert(payload, 'pages', { slug: { equals: p.slug } }, data)
  }

  // also index the remaining loose photos so editors can reuse them
  for (const key of Object.keys(D.IMAGES)) await media(payload, key)

  // System pages (Laman Utama, Penaung Dakwah, Ketelusan, AJK, Berita) built from blocks, filled from the globals above
  // (BUILD-NOTES §14). Existing ones are kept; --force rebuilds them from the globals.
  const { failed } = await migrateToBlocks(payload, { force: FORCE, log })
  if (failed.length) throw new Error(`System pages failed: ${failed.join(', ')}`)

  log('done')
}

// `payload run` exits right after the module is imported, so wait here (top-level await).
try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
