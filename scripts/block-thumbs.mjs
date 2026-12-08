/**
 * Pictures for the "Tambah Blok" picker (BUILD-NOTES §14.3): one 600x400 WebP per block type in public/assets/blocks/,
 * cut from the live site. Each page's visible blocks are matched to the top-level children of <main> in order.
 *
 * Usage (dev server on :3000, pages published):
 *   node scripts/block-thumbs.mjs [slug,slug,...]        default: home,penaung,ketelusan,ajk,berita,hubungi
 * The first page that has a block type wins. Block types used on no listed page are reported as "missing":
 * add them to a (temporary) page and pass its slug. Existing files are overwritten.
 */
import { chromium } from '@playwright/test'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE_URL || 'http://localhost:3000'
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/assets/blocks')
const slugs = (process.argv[2] || 'home,penaung,ketelusan,ajk,berita,hubungi').split(',').filter(Boolean)
const W = 1280 // viewport width for the capture
const TW = 600 // thumbnail size (3:2, as Payload's picker shows it)
const TH = 400

mkdirSync(OUT, { recursive: true })
// Playwright's own Chromium if installed (npx playwright install chromium), else the local Google Chrome.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
const ctx = await browser.newContext({ viewport: { width: W, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
const page = await ctx.newPage()
const done = new Set()

for (const slug of slugs) {
  const res = await fetch(`${BASE}/api/pages?where[slug][equals]=${slug}&depth=0&limit=1`).then((r) => r.json())
  const doc = res.docs?.[0]
  if (!doc) {
    console.log(`skip ${slug}: no published page`)
    continue
  }
  const types = (doc.layout || []).filter((b) => !b.hidden).map((b) => b.blockType)
  await page.goto(`${BASE}${slug === 'home' ? '/' : '/' + slug}`, { waitUntil: 'networkidle' })
  // Hide the site chrome, load lazy images, wait for them.
  await page.addStyleTag({ content: '.site-head,.mock-bar,.give-bar,.toast,.skip,nextjs-portal{display:none!important}' })
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'))
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => ((i.onload = r), (i.onerror = r))))))
  })
  await page.waitForTimeout(800)
  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll('main#main > *')].map((el) => {
      // A display:contents wrapper (e.g. #news-list-wrap) has no box of its own: use its children's.
      const rects = (getComputedStyle(el).display === 'contents' ? [...el.children] : [el])
        .map((c) => c.getBoundingClientRect())
        .filter((r) => r.height > 0)
      if (!rects.length) return { y: 0, h: 0 }
      const top = Math.min(...rects.map((r) => r.top))
      const bottom = Math.max(...rects.map((r) => r.bottom))
      return { y: top + window.scrollY, h: bottom - top }
    }),
  ).then((list) => list.filter((b) => b.h > 0)) // e.g. the hidden #article next to the news list
  if (boxes.length !== types.length) {
    console.log(`skip ${slug}: ${types.length} visible blocks but ${boxes.length} elements in <main> (a block rendered nothing?)`)
    continue
  }
  for (let i = 0; i < types.length; i++) {
    const t = types[i]
    if (done.has(t)) continue
    const { y, h } = boxes[i]
    const clipH = Math.max(1, Math.min(h, Math.round((W * TH) / TW)))
    const png = await page.screenshot({ clip: { x: 0, y, width: W, height: clipH }, fullPage: true })
    // Fit the shot into 600x400 (short bands are letterboxed on the paper colour) and encode as WebP in the browser.
    const webp = await page.evaluate(
      async ({ src, TW, TH }) => {
        const img = new Image()
        img.src = src
        await img.decode()
        const c = document.createElement('canvas')
        c.width = TW
        c.height = TH
        const g = c.getContext('2d')
        g.fillStyle = '#f4efe4'
        g.fillRect(0, 0, TW, TH)
        const s = Math.min(TW / img.width, TH / img.height)
        const w = img.width * s
        const h = img.height * s
        g.imageSmoothingQuality = 'high'
        g.drawImage(img, (TW - w) / 2, (TH - h) / 2, w, h)
        return c.toDataURL('image/webp', 0.8)
      },
      { src: 'data:image/png;base64,' + png.toString('base64'), TW, TH },
    )
    writeFileSync(path.join(OUT, `${t}.webp`), Buffer.from(webp.split(',')[1], 'base64'))
    done.add(t)
    console.log(`${t}.webp  (from /${slug === 'home' ? '' : slug}, block ${i + 1})`)
  }
}
await browser.close()

// Report block types (slug: '…' in src/blocks/**) that still have no picture.
const blocksDir = path.resolve(OUT, '../../../src/blocks')
const slugsInConfig = new Set()
for (const f of readdirSync(blocksDir, { recursive: true })) {
  if (!String(f).endsWith('.ts')) continue
  for (const m of readFileSync(path.join(blocksDir, String(f)), 'utf8').matchAll(/^\s*slug: '([^']+)'/gm)) slugsInConfig.add(m[1])
}
const missing = [...slugsInConfig].filter((s) => !existsSync(path.join(OUT, `${s}.webp`)))
console.log(`\n${done.size} thumbnails written to ${OUT}`)
if (missing.length) console.log(`missing (no picture yet): ${missing.join(', ')}`)
