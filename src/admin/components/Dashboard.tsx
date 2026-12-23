import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'
import React from 'react'
import { roleOf, type Role } from '../../access'
import { ACTIVITY_ACTIONS } from '../../lib/activity'
import { getCampaignTotals } from '../../lib/content'
import { isSystemKey, type SystemKey } from '../../lib/system-pages'

/**
 * Simple Malay dashboard that replaces Payload's card grid (admin.components.views.dashboard).
 * Greeting, a few counters (new Penaung enquiries also ring the bell in the top bar, NotificationBell.tsx), money collected per campaign (highest first),
 * big quick actions, then one line per nav group saying what is edited there.
 * Penulis only sees news-related things.
 */

const ROLE_LABEL: Record<Role, string> = {
  'super-admin': 'Super Admin',
  admin: 'Admin',
  editor: 'Editor',
  penulis: 'Penulis',
}

const rm = (n: number) => `RM ${n.toLocaleString('ms-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

type RecentEnquiry = { id: number; name: string; tier?: string | null; status?: string | null; createdAt: string }
type ActivityRow = { id: number; actor_label?: string | null; action: string; target_label?: string | null; title?: string | null; updatedAt: string }

const ENQ_TONE: Record<string, string> = { Baharu: 'amber', Dihubungi: 'blue', Selesai: 'green' }
const ACTION_WORD: Record<string, string> = Object.fromEntries(ACTIVITY_ACTIONS.map((a) => [a.value, a.label]))

/** "24 Dis, 3:05 ptg" in Malaysia time. */
function shortDate(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000)
  const h = d.getUTCHours()
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]!.slice(0, 3)}, ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'pg' : 'ptg'}`
}

type CampaignRow = { id: number; title: string; active: boolean; total: number; target: number; pct: number | null }

const MONTHS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']
const DAYS = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']

function todayMs(): string {
  // Asia/Kuala_Lumpur, without relying on the server's ICU data having Malay.
  const d = new Date(Date.now() + 8 * 3600 * 1000)
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

function greeting(): string {
  const h = new Date(Date.now() + 8 * 3600 * 1000).getUTCHours()
  if (h < 12) return 'Selamat pagi'
  if (h < 15) return 'Selamat tengah hari'
  if (h < 19) return 'Selamat petang'
  return 'Selamat malam'
}

/** `page`: a system page (BUILD-NOTES §14); the chip opens that page doc, and is hidden while the doc does not exist
 * (before `pnpm migrate:blocks`). `href`: a fixed admin link. */
type Link_ = { label: string; href?: string; page?: SystemKey }
type Group = { title: string; text: string; links: Link_[] }

const ALL_GROUPS: Group[] = [
  {
    title: 'Halaman',
    text: 'Setiap halaman laman web dibina dari blok. Buka satu halaman untuk ubah teks, susun, tambah atau sorok bahagiannya.',
    links: [
      { label: 'Laman Utama', page: 'home' },
      { label: 'Penaung Dakwah', page: 'penaung' },
      { label: 'Ketelusan', page: 'ketelusan' },
      { label: 'AJK & Penasihat', page: 'ajk' },
      { label: 'Berita', page: 'berita' },
      { label: 'Semua halaman', href: '/admin/collections/pages' },
    ],
  },
  {
    title: 'Berita',
    text: 'Tulis, sunting dan terbitkan berita. Berita terbaru juga keluar di laman utama.',
    links: [{ label: 'Semua berita', href: '/admin/collections/news' }],
  },
  {
    title: 'Kempen',
    text: 'Kempen sumbangan dengan borang BeriSalam sendiri. Kempen yang ditanda "Papar di laman utama" keluar di bahagian Kempen semasa.',
    links: [
      { label: 'Semua kempen', href: '/admin/collections/campaigns' },
      { label: 'Tambah kempen', href: '/admin/collections/campaigns/create' },
    ],
  },
  {
    title: 'Pertanyaan',
    text: 'Borang minat dari halaman Penaung Dakwah. Hubungi mereka, kemudian tukar status.',
    links: [{ label: 'Pertanyaan Penaung', href: '/admin/collections/enquiries' }],
  },
  {
    title: 'Senarai data',
    text: 'Senarai yang dipapar dalam halaman: jadual Islamic Centre, carta perbelanjaan, laporan PDF, kategori penaung dan ahli AJK. Tajuk dan teks di sekelilingnya disunting dalam halaman itu sendiri.',
    links: [
      { label: 'Islamic Centre', href: '/admin/collections/centres' },
      { label: 'Perbelanjaan tahunan', href: '/admin/collections/spending' },
      { label: 'Laporan PDF', href: '/admin/collections/reports' },
      { label: 'Kategori Penaung', href: '/admin/collections/tiers' },
      { label: 'Ahli AJK & Penasihat', href: '/admin/collections/committee' },
    ],
  },
  {
    title: 'Tetapan',
    text: 'Alamat, telefon, akaun bank, menu laman web, semua gambar dan fail PDF, serta pengguna admin.',
    links: [
      { label: 'Maklumat pertubuhan & hubungan', href: '/admin/globals/site-settings' },
      { label: 'Menu laman web', href: '/admin/globals/navigation' },
      { label: 'Gambar', href: '/admin/collections/media' },
      { label: 'Fail PDF', href: '/admin/collections/documents' },
      { label: 'Pengguna admin', href: '/admin/collections/users' },
    ],
  },
]

const PENULIS_GROUPS: Group[] = [
  {
    title: 'Berita',
    text: 'Tulis berita dan simpan sebagai draf. Editor akan menyemak dan menerbitkannya.',
    links: [{ label: 'Semua berita', href: '/admin/collections/news' }],
  },
  {
    title: 'Gambar',
    text: 'Gambar untuk berita. Anda juga boleh muat naik terus dari borang berita.',
    links: [{ label: 'Gambar', href: '/admin/collections/media' }],
  },
]

export async function Dashboard(props: AdminViewServerProps) {
  const { initPageResult } = props
  const { req } = initPageResult
  const { payload, user } = req
  const role = roleOf(user)
  const isPenulis = role === 'penulis'
  const canUsers = role === 'super-admin' || role === 'admin'
  const name = ((user as { name?: string | null } | null)?.name || user?.email || '').split(' ')[0]

  const count = async (collection: 'news' | 'enquiries' | 'campaigns', where: Record<string, unknown>) => {
    try {
      const r = await payload.count({ collection, where: where as never, req, overrideAccess: false })
      return r.totalDocs
    } catch {
      return null
    }
  }

  const [newEnquiries, activeCampaigns, published, drafts] = await Promise.all([
    isPenulis ? Promise.resolve(null) : count('enquiries', { status: { equals: 'Baharu' } }),
    isPenulis
      ? Promise.resolve(null)
      : count('campaigns', { and: [{ _status: { equals: 'published' } }, { status: { equals: 'Aktif' } }] }),
    count('news', { _status: { equals: 'published' } }),
    count('news', { _status: { equals: 'draft' } }),
  ])

  // Right column: latest enquiries (any status) and the latest changes (Log aktiviti; Admin and up only).
  let recentEnq: RecentEnquiry[] = []
  let activity: ActivityRow[] = []
  if (!isPenulis) {
    try {
      const r = await payload.find({ collection: 'enquiries', sort: '-createdAt', limit: 5, depth: 0, req, overrideAccess: false })
      recentEnq = r.docs as unknown as RecentEnquiry[]
    } catch {
      /* no access */
    }
  }
  try {
    const r = await payload.find({ collection: 'activity-log', where: { action: { not_equals: 'login' } }, sort: '-updatedAt', limit: 6, depth: 0, req, overrideAccess: false })
    activity = r.docs as unknown as ActivityRow[]
  } catch {
    /* Log aktiviti is for Admin and up */
  }

  // Money collected per published campaign (same sums as the site: BeriSalam + webhook + "Kutipan lain").
  let campaigns: CampaignRow[] = []
  if (!isPenulis) {
    try {
      const r = await payload.find({ collection: 'campaigns', where: { _status: { equals: 'published' } }, depth: 0, limit: 100, pagination: false, req, overrideAccess: false })
      campaigns = await Promise.all(
        r.docs.map(async (c) => {
          const t = await getCampaignTotals(c)
          return { id: c.id, title: c.title, active: c.status === 'Aktif', total: t.total, target: t.target, pct: t.target > 0 ? Math.min(100, Math.floor((t.total / t.target) * 100)) : null }
        }),
      )
      campaigns.sort((a, b) => b.total - a.total || Number(b.active) - Number(a.active))
    } catch {
      /* BeriSalam or access problem: the section is skipped */
    }
  }
  const grand = campaigns.reduce((n, c) => n + c.total, 0)
  const grandActive = campaigns.filter((c) => c.active).reduce((n, c) => n + c.total, 0)
  const maxTotal = Math.max(1, ...campaigns.map((c) => c.total))

  // System page docs (Laman Utama, Penaung…), so chips open the page editor directly.
  const systemIds: Partial<Record<SystemKey, number | string>> = {}
  if (!isPenulis) {
    try {
      const r = await payload.find({ collection: 'pages', where: { system_key: { exists: true } }, depth: 0, limit: 10, pagination: false, draft: true, req, overrideAccess: false })
      for (const d of r.docs as { id: number | string; system_key?: unknown }[]) if (isSystemKey(d.system_key)) systemIds[d.system_key] = d.id
    } catch {
      /* before the schema has system_key: keep the fallback links */
    }
  }
  const hrefOf = (l: Link_): string | undefined => (l.page && systemIds[l.page] ? `/admin/collections/pages/${systemIds[l.page]}` : l.href)

  const counters: { n: number | null; label: string; href: string; alert?: boolean }[] = [
    ...(isPenulis
      ? []
      : [
          {
            n: newEnquiries,
            label: 'Pertanyaan baharu',
            href: '/admin/collections/enquiries?where[status][equals]=Baharu',
            alert: Boolean(newEnquiries),
          },
          {
            n: activeCampaigns,
            label: 'Kempen aktif',
            href: '/admin/collections/campaigns?where[status][equals]=Aktif',
          },
        ]),
    { n: published, label: 'Berita diterbit', href: '/admin/collections/news?where[_status][equals]=published' },
    { n: drafts, label: isPenulis ? 'Draf berita (belum diterbit)' : 'Draf berita menunggu', href: '/admin/collections/news?where[_status][equals]=draft' },
  ]

  const actions: { label: string; sub: string; href: string; primary?: boolean; external?: boolean }[] = isPenulis
    ? [
        { label: 'Tulis berita baharu', sub: 'Disimpan sebagai draf', href: '/admin/collections/news/create', primary: true },
        { label: 'Senarai berita', sub: 'Sunting draf anda', href: '/admin/collections/news' },
        { label: 'Lihat laman web', sub: 'Buka di tab baharu', href: '/', external: true },
      ]
    : [
        { label: 'Tulis berita baharu', sub: 'Berita & aktiviti', href: '/admin/collections/news/create', primary: true },
        { label: 'Tambah kempen', sub: 'Kempen sumbangan + borang BeriSalam', href: '/admin/collections/campaigns/create' },
        { label: 'Lihat pertanyaan penaung', sub: 'Dari borang Penaung Dakwah', href: '/admin/collections/enquiries' },
        { label: 'Sunting laman utama', sub: 'Statistik, teks dan susunan bahagian', href: hrefOf({ label: '', page: 'home', href: '/admin/collections/pages' })! },
        { label: 'Lihat laman web', sub: 'Buka di tab baharu', href: '/', external: true },
      ]

  const groups = (isPenulis ? PENULIS_GROUPS : ALL_GROUPS)
    .map((g) => ({
      ...g,
      links: g.links
        .map((l) => ({ label: l.label, href: hrefOf(l) }))
        .filter((l): l is { label: string; href: string } => Boolean(l.href) && (canUsers || !l.href!.endsWith('/users'))),
    }))
    .filter((g) => g.links.length)

  return (
    <div className="ar-dash gutter--left gutter--right">
      <header className="ar-dash__head">
        <p className="ar-dash__date">{todayMs()}</p>
        <h1 className="ar-dash__title">
          {greeting()}
          {name ? `, ${name}` : ''}
        </h1>
        <p className="ar-dash__role">
          Anda log masuk sebagai <span className="ar-pill">{role ? ROLE_LABEL[role] : 'Pengguna'}</span>
          {isPenulis ? ' · Anda boleh menulis berita dan menyimpannya sebagai draf.' : null}
        </p>
      </header>

      <div className="ar-dash__grid">
        <div className="ar-dash__main">
      <section aria-label="Ringkasan" className="ar-dash__counters">
        {counters.map((c) => (
          <Link key={c.label} href={c.href} className={`ar-counter${c.alert ? ' ar-counter--alert' : ''}`}>
            <span className="ar-counter__n">{c.n ?? '–'}</span>
            <span className="ar-counter__label">{c.label}</span>
          </Link>
        ))}
      </section>

      {campaigns.length ? (
        <section aria-labelledby="ar-funds-h" className="ar-dash__section">
          <h2 id="ar-funds-h" className="ar-dash__h2">
            Kutipan kempen
          </h2>
          <div className="ar-funds">
            <div className="ar-funds__totals">
              <p className="ar-funds__big">
                <span className="ar-funds__label">Jumlah semua kempen</span>
                <strong>{rm(grand)}</strong>
              </p>
              <p className="ar-funds__small">
                <span className="ar-funds__label">Kempen aktif sahaja</span>
                <strong>{rm(grandActive)}</strong>
              </p>
              <p className="ar-funds__note">Dalam talian (BeriSalam) dan kutipan lain yang diisi dalam kempen. Kempen draf tidak dikira.</p>
            </div>
            <ol className="ar-funds__list">
              {campaigns.map((c, i) => (
                <li key={c.id} className="ar-fund">
                  <span className="ar-fund__rank" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="ar-fund__main">
                    <div className="ar-fund__row">
                      <Link className="ar-fund__title" href={`/admin/collections/campaigns/${c.id}`}>
                        {c.title}
                      </Link>
                      <span className={`ar-tag ar-tag--${c.active ? 'green' : 'grey'}`}>
                        <span className="ar-tag__dot" aria-hidden="true" />
                        {c.active ? 'Aktif' : 'Tamat'}
                      </span>
                    </div>
                    <div className="ar-fund__bar" aria-hidden="true">
                      <span style={{ width: `${c.pct ?? Math.round((c.total / maxTotal) * 100)}%` }} />
                    </div>
                    <p className="ar-fund__meta">
                      <strong>{rm(c.total)}</strong>
                      {c.target > 0 ? ` daripada ${rm(c.target)} · ${c.pct}%` : ' · tiada sasaran'}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="ar-actions-h" className="ar-dash__section">
        <h2 id="ar-actions-h" className="ar-dash__h2">
          Apa yang anda mahu buat?
        </h2>
        <div className="ar-actions">
          {actions.map((a) =>
            a.external ? (
              <a key={a.label} href={a.href} target="_blank" rel="noopener" className="ar-action">
                <span className="ar-action__label">{a.label} ↗</span>
                <span className="ar-action__sub">{a.sub}</span>
              </a>
            ) : (
              <Link key={a.label} href={a.href} className={`ar-action${a.primary ? ' ar-action--primary' : ''}`}>
                <span className="ar-action__label">{a.label}</span>
                <span className="ar-action__sub">{a.sub}</span>
              </Link>
            ),
          )}
        </div>
      </section>

      <section aria-labelledby="ar-groups-h" className="ar-dash__section">
        <h2 id="ar-groups-h" className="ar-dash__h2">
          {isPenulis ? 'Bahagian anda' : 'Semua bahagian'}
        </h2>
        <ul className="ar-groups">
          {groups.map((g) => (
            <li key={g.title} className="ar-group">
              <div className="ar-group__text">
                <h3 className="ar-group__title">{g.title}</h3>
                <p>{g.text}</p>
              </div>
              <div className="ar-group__links">
                {g.links.map((l) => (
                  <Link key={l.href} href={l.href} className="ar-chip">
                    {l.label}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
        </div>

        <aside className="ar-dash__side" aria-label="Maklumat sisi">
          {recentEnq.length ? (
            <section className="ar-side" aria-labelledby="ar-side-enq">
              <div className="ar-side__head">
                <h2 id="ar-side-enq" className="ar-side__title">
                  Pertanyaan terbaru
                </h2>
                <Link href="/admin/collections/enquiries" className="ar-side__more">
                  Semua
                </Link>
              </div>
              <ul className="ar-side__list">
                {recentEnq.map((e) => (
                  <li key={e.id}>
                    <Link href={`/admin/collections/enquiries/${e.id}`} className="ar-side__item">
                      <span className="ar-side__main">
                        <span className="ar-side__name">{e.name}</span>
                        <span className="ar-side__meta">
                          {e.tier ? `${e.tier} · ` : ''}
                          {shortDate(e.createdAt)}
                        </span>
                      </span>
                      <span className={`ar-tag ar-tag--${ENQ_TONE[e.status ?? ''] ?? 'grey'}`}>{e.status}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {activity.length ? (
            <section className="ar-side" aria-labelledby="ar-side-act">
              <div className="ar-side__head">
                <h2 id="ar-side-act" className="ar-side__title">
                  Aktiviti terkini
                </h2>
                <Link href="/admin/collections/activity-log" className="ar-side__more">
                  Semua
                </Link>
              </div>
              <ul className="ar-side__list ar-side__list--act">
                {activity.map((a) => (
                  <li key={a.id} className="ar-act">
                    <span className={`ar-act__dot ar-act__dot--${a.action}`} aria-hidden="true" />
                    <span className="ar-side__main">
                      <span className="ar-act__text">
                        <b>{(a.actor_label || 'Sistem').replace(/\s*\(.*\)$/, '')}</b> {(ACTION_WORD[a.action] ?? a.action).toLowerCase()} {a.target_label ? <em>{a.target_label}</em> : null}
                        {a.title ? `: ${a.title}` : ''}
                      </span>
                      <span className="ar-side__meta">{shortDate(a.updatedAt)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="ar-side" aria-labelledby="ar-side-help">
            <div className="ar-side__head">
              <h2 id="ar-side-help" className="ar-side__title">
                Panduan & latihan
              </h2>
            </div>
            <ul className="ar-side__list">
              <li>
                <a className="ar-side__item" href="/api/panduan/manual?lihat" target="_blank" rel="noopener">
                  <span className="ar-side__main">
                    <span className="ar-side__name">Manual pengguna</span>
                    <span className="ar-side__meta">Langkah demi langkah dengan gambar skrin</span>
                  </span>
                  <span className="ar-tag ar-tag--red">PDF</span>
                </a>
              </li>
              <li>
                <a className="ar-side__item" href="/api/panduan/slide?lihat" target="_blank" rel="noopener">
                  <span className="ar-side__main">
                    <span className="ar-side__name">Slide latihan</span>
                    <span className="ar-side__meta">Ringkasan untuk sesi latihan</span>
                  </span>
                  <span className="ar-tag ar-tag--red">PDF</span>
                </a>
              </li>
              <li>
                <a className="ar-side__item" href="/api/panduan/manual">
                  <span className="ar-side__main">
                    <span className="ar-side__name">Muat turun manual ↓</span>
                    <span className="ar-side__meta">Simpan ke komputer untuk dicetak</span>
                  </span>
                </a>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}

export default Dashboard
