// Screenshots for the user manual. Run from ar-rahmah-cms (needs @playwright/test):
//   cp ../ar-rahmah-manual/src/shots.mjs ./.shots.tmp.mjs && node .shots.tmp.mjs <list.json> <outDir>
// list.json: [{ "name": "x", "url": "/admin", "w": 1440, "h": 900, "full": false, "login": true, "steps": [...] }]
// steps: {click: selector} {fill: [selector, text]} {wait: ms} {scroll: selector} {eval: "js"} {hover: selector}
import { chromium } from '@playwright/test'
import fs from 'node:fs'

const [listFile, out] = process.argv.slice(2)
const list = JSON.parse(fs.readFileSync(listFile, 'utf8'))
const seed = fs.readFileSync('src/seed/data.ts', 'utf8')
const m = seed.match(/email: '(admin@arrahmah\.local)', password: '([^']+)'/)
const BASE = 'http://localhost:3000'
// Hide secrets that may be on screen (webhook link key).
const MASK = `
  .ar-funding code{filter:blur(6px)!important}
  nextjs-portal{display:none!important}
`
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME })
const ctxs = {}
async function ctxFor(w, h, login) {
  const k = `${w}x${h}${login}`
  if (ctxs[k]) return ctxs[k]
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'ms-MY', timezoneId: 'Asia/Kuala_Lumpur' })
  if (login !== false) await ctx.request.post(BASE + '/api/users/login', { data: { email: m[1], password: m[2] } })
  ctxs[k] = ctx
  return ctx
}
for (const s of list) {
  const ctx = await ctxFor(s.w || 1440, s.h || 900, s.login)
  const page = await ctx.newPage()
  page.setDefaultTimeout(10000)
  try {
    await page.goto(BASE + s.url, { waitUntil: 'networkidle' })
    await page.addStyleTag({ content: MASK })
    await page.waitForTimeout(s.settle ?? 900)
    const tog = page.locator('#live-preview-toggler')
    for (let i = 0; i < 4 && (await tog.count()); i++) {
      await page.waitForTimeout(800)
      const open = (await page.locator('.live-preview-window, .live-preview').count()) > 0 || ((await tog.first().textContent()) || '').includes('Tutup')
      if (open === !!s.live) break
      await tog.first().click()
      await page.waitForTimeout(s.live ? 5000 : 1500)
    }
    for (const st of s.steps || []) {
      if (st.click) await page.locator(st.click).first().click()
      if (st.hover) await page.locator(st.hover).first().hover()
      if (st.fill) await page.locator(st.fill[0]).first().fill(st.fill[1])
      if (st.scroll) await page.locator(st.scroll).first().scrollIntoViewIfNeeded()
      if (st.eval) await page.evaluate(st.eval)
      if (st.press) await page.keyboard.press(st.press)
      if (st.type) await page.keyboard.type(st.type, { delay: 10 })
      if (st.mark) {
        const boxes = []
        for (const [sel, label] of st.mark) {
          const b = await page.locator(sel).first().boundingBox().catch(() => null)
          if (b) boxes.push({ ...b, label })
          else console.log('  no mark', sel)
        }
        await page.evaluate((boxes) => {
          for (const b of boxes) {
            const r = document.createElement('div')
            r.className = 'ar-mark'
            const L = Math.max(b.x - 5, 2), T = Math.max(b.y - 5, 2)
            Object.assign(r.style, { position: 'fixed', left: L + 'px', top: T + 'px', width: Math.min(b.width + 10, innerWidth - L - 2) + 'px', height: Math.min(b.height + 10, innerHeight - T - 2) + 'px', border: '3px solid #d6352b', borderRadius: '8px', zIndex: 99999, pointerEvents: 'none', boxShadow: '0 0 0 3px rgba(255,255,255,.7)' })
            const t = document.createElement('span')
            t.textContent = b.label
            Object.assign(t.style, { position: 'absolute', left: L < 20 ? '6px' : '-16px', top: T < 20 ? '6px' : '-16px', minWidth: '28px', height: '28px', padding: '0 6px', borderRadius: '14px', background: '#d6352b', color: '#fff', font: '700 15px/28px system-ui', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,.3)' })
            r.appendChild(t)
            document.body.appendChild(r)
          }
        }, boxes)
      }
      await page.waitForTimeout(st.wait ?? 500)
    }
    const opt = { path: `${out}/${s.name}.png`, fullPage: !!s.full }
    if (s.clip) await page.locator(s.clip).first().screenshot({ path: opt.path })
    else await page.screenshot(opt)
    console.log('ok', s.name)
  } catch (e) {
    console.log('FAIL', s.name, String(e).split('\n')[0].slice(0, 160))
    await page.screenshot({ path: `${out}/${s.name}.FAIL.png` }).catch(() => {})
  }
  await page.close()
}
await browser.close()
