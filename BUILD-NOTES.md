# Ar Rahmah CMS: build notes

Next.js 16 (App Router) + Payload CMS 3.94 + SQLite. The public site is a port of the static site in
`../ar-rahmah-website`. Same markup, classes, ids and `data-*` hooks, so `style.css` and `motion.js` work unchanged.
All content comes from Payload.

## 1. How to run

```bash
pnpm install          # pnpm 12 works. package.json "engines" was relaxed to node >=22
pnpm seed             # idempotent. Creates missing content only
pnpm seed -- --force  # overwrite existing content with the defaults (resets admin edits!)
pnpm dev              # http://localhost:3000, admin at /admin
pnpm generate:types   # after any schema change -> src/payload-types.ts
pnpm migrate:blocks   # create the 5 system pages (blocks) from the old globals; idempotent (§14.4). Done on the main DB 2026-12-08
```

- `.env` (gitignored): `DATABASE_URI=file:./ar-rahmah.db`, `PAYLOAD_SECRET=...`, `NEXT_PUBLIC_SERVER_URL=http://localhost:3000`
  (canonical / og:image origin; set the real domain in production). See `.env.example`.
- `pnpm lint` (ESLint 9 flat config from `eslint-config-next`; `no-html-link-for-pages` and `no-img-element` are off on purpose) and `pnpm build` both pass.
- DB file: `ar-rahmah.db` (gitignored). Uploads: `media/` (images), `documents/` (PDFs), both gitignored.
- The schema is pushed automatically in dev (no migrations yet). Before production, run `payload migrate:create`.
- Shared dev server: one `next dev` on port 3000, started with nohup, log in `.dev.log`.
  Check first: `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/`.
  If it is down, restart only when `ps aux | grep "next dev" | grep ar-rahmah-cms` shows nothing:
  `nohup pnpm dev --port 3000 > .dev.log 2>&1 &`
  Never start a second one, and never run `next build` while it runs.

### Logins (local demo, password `demo1234`)
| Email | Role |
|---|---|
| admin@arrahmah.local | Super Admin |
| editor@arrahmah.local | Editor (demo) |
| penulis@arrahmah.local | Penulis (demo) |

### Roles
- **Super Admin**: everything, including all users.
- **Admin** (added 2026-12-09): everything Editor can do, plus Pengguna admin for Editor and Penulis accounts
  (add, edit, reset password, delete). Cannot create, edit or delete Admin/Super Admin accounts, cannot give
  those roles, cannot change own role. Guarded by access rules plus the `guardRoleChange` hook in Users.ts.
  Nobody can delete their own account (`preventSelfDelete`).
- **Editor**: all content, media, PDFs and enquiries. Cannot manage users (sees and edits only own account).
- **Penulis**: creates and edits Berita (drafts) and uploads images. Publishing throws
  "Penulis tidak boleh menerbitkan berita…" (403, from a `beforeChange` hook). Other collections and globals are hidden and read-only.

Role matrix (R = read in admin, W = create/edit/publish, – = hidden):

| Area | Super Admin | Admin | Editor | Penulis |
|---|---|---|---|---|
| Berita (`news`) | W | W | W | W drafts only (autosave on; publish blocked) |
| Kempen (`campaigns`) | W | W | W | – |
| Halaman (`pages`, incl. the 5 system pages; system pages cannot be deleted) | W | W | W | – |
| Menu laman web (`navigation`), Tetapan and the hidden legacy globals | W | W | W | – |
| Senarai data (centres, spending, reports, tiers, committee) | W | W | W | – |
| Gambar (`media`) | W | W | W | W (upload) |
| Fail PDF, Pertanyaan | W | W | W | – |
| Pengguna admin (`users`) | W | R all; W own + Editor/Penulis | own account | own account |
| Live preview / draft mode | yes | yes | yes | Berita only: drafts of Kempen, Halaman and globals stay hidden from them (REST and draft mode) |

## 2. File map

```
src/payload.config.ts            collections + globals registration, sqlite adapter (DATABASE_URI)
src/access/index.ts              anyone, isLoggedIn, isSuperAdmin, isStaffRole, isEditorOrAbove, isSuperAdminOrSelf, canManageUsers/canUpdateUser/canDeleteUser, hideFromPenulis
src/collections/*.ts             Users, Media, Documents, News, Campaigns, Pages, Centres, Spending, Reports, Tiers, Committee, Enquiries
src/globals/*.ts                 SiteSettings, Navigation (live) + HomePage, Stats, Donation, Programmes, PenaungPage, Transparency, AjkPage
                                 (legacy: hidden, not read by the site, kept as migration source / rollback, §14.5)
                                 (+ shared.ts: field helpers, globalAdmin(), globalDrafts)
src/blocks/                      page-builder blocks for `pages`, one folder per area (§14); index.ts combines them (PAGE_BLOCKS)
src/components/blocks/           block components, one map per area (§14); RenderBlocks.tsx renders pages.layout
scripts/block-thumbs.mjs         makes the "Tambah Blok" picker pictures (public/assets/blocks/<slug>.webp) from the live site (§14.3)
src/lib/system-pages.ts          the 5 system pages (home, penaung, ketelusan, ajk, berita): keys, slugs, paths, pagePath()
src/seed/system-pages.ts, migrate-to-blocks.ts, blocks/   `pnpm migrate:blocks` and the per-page mappers (§14)
src/fields/slug.ts, link.ts      slugField() (+ RESERVED_SLUGS) and linkFields() (page / kempen / berita / custom URL / social)
src/lib/preview.ts               preview secret, previewURL(), publicPath(), GLOBAL_PATHS, COLLECTION_PATHS, breakpoints
src/lib/links.ts                 resolveHref() / isCurrentHref() for CMS menu links
src/lib/nav-defaults.ts          DEFAULT_HEADER / DEFAULT_FOOTER (seed + fallback when the menu global is empty)
src/lib/new-draft.ts (+ new-draft-titles.ts)  "Tambah baharu" placeholder title, publish guard, clean-up of untouched drafts (§11)
src/lib/bcl.ts, youtube.ts       parseBcl()/bclEmbedUrl()/bclFormUrl(), youtubeId()/youtubeEmbed()
src/admin/                       admin UI: groups.ts (nav groups), i18n-ms.ts (Malay strings), components/ (see §9)
src/lib/content.ts               server-only data helpers (Payload local API, React cache()d per request)
src/lib/format.ts                pure formatters (fmtRM, shortRM, fmtDate, telHref, waHref, img, initials …)
src/lib/slugify.ts               slugify()
src/components/                  shared server components (PageShell, SiteHeader, SiteFooter, GiveBar, SpendingChart, NewsCard/NewsList, ReportList,
                                 CampaignCard/CampaignGrid, RichBody, RenderBlocks, SystemPage) + client BclEmbed, LivePreviewListener
src/app/(frontend)/layout.tsx    <html lang="ms">, fonts, html.js inline script, global CSS, ui.js + motion.js
src/app/(frontend)/styles/       tokens.css, base.css, style.css (copied unchanged; style.css @imports the other two)
src/app/(frontend)/not-found.tsx generic 404 inside the site chrome
src/app/(frontend)/{page,penaung,ketelusan,ajk,berita}  system pages: render the page doc's blocks (§14); 404 if the doc is missing
src/app/(frontend)/penaung/      + InterestForm.tsx, actions.ts (the penaung-form block's client form + server action)
src/app/(frontend)/berita/[slug] news article
src/app/(frontend)/kempen, kempen/[slug]   campaign list and campaign page (BCL embed)
src/app/(frontend)/[slug]        CMS pages (`pages` collection). Static routes win over it
src/app/(frontend)/next/preview, next/exit-preview   draft-mode on/off route handlers
src/seed/index.ts, data.ts, assets/   seed runner, all seed content, photos
public/motion.js                 copied unchanged
public/ui.js                     interaction half of the old site.js
public/assets/blocks/            one 600x400 WebP per block type (picker thumbnails, §14.3)
public/assets/                   logo.png, logo-gold.png, pelajar.jpg (news-card fallback), hero.jpg, pengerusi.jpg, pendidikan.jpg,
                                 dakwah.jpg, kebajikan.jpg (fallbacks when the matching Media field is empty, as in the static site)
next.config.ts                   + permanent redirects /index.html→/, /penaung.html→/penaung, /ketelusan.html, /ajk.html, /berita.html; /admin.html→/admin
```

## 3. Schema

Uploads come back from the helpers as populated `Media` objects (depth 1). Use `img(field, size?)` from `@/lib/format`.

**Since §14 (2026-12-08) page text lives in the blocks of the `pages` collection** (system pages, §14). The content globals
below marked *legacy* are hidden in the admin and NOT read by the site any more: they keep the pre-blocks content as the
input of `pnpm migrate:blocks` / `pnpm seed` and as a rollback source (§14.5). Edit text in Halaman › <page>.
Live globals: `site-settings` (shared info) and `navigation`.
Types are in `@/payload-types` (`SiteSetting`, `HomePage`, `Stat`, `Donation`, `Programme`, `PenaungPage`,
`Transparency`, `AjkPage`, `News`, `Centre`, `Spending`, `Report`, `Tier`, `Committee`, `Enquiry`, `Media`, `Document`, `User`).
Every text field is optional (`string | null | undefined`) unless marked *req*. Array rows also carry an `id`.

### Globals

**`site-settings`** (`SiteSetting`, helper `getSettings()`). Live: shared info for the footer, give-bar and blocks.
Legacy (hidden tab "Laman utama: hero & tentang", not read by the site; now in blocks home-hero/home-about/home-vision):
`hero_title`*req*, `hero_text`, `hero_image` (Media), `hero_caption`, `about_title`, `about_text`, `visi`,
`chair_quote` (no outer quotes), `chair_name`, `chair_role`, `chair_photo` (Media). Live: `tagline_en`, `ros`, `founded`,
`status_text` ("Pertubuhan Bukan Kerajaan (NGO)"), `address`, `office`, `email`, `phone1_name`, `phone1`, `phone2_name`, `phone2`,
`whatsapp` (digits, "60124758876"), `whatsapp_text` (prefilled WA message), `bank_name`, `bank_holder`, `bank_acc` ("5520 3110 4857"),
`facebook`, `tiktok`, `show_mock_bar` (boolean, default true).

**`home-page`** (`HomePage`, *legacy*). Home section texts not covered elsewhere:
`visi_caption`, `model_title`, `model_text`, `model_steps[] {text}` (7 steps), `centres_title`, `centres_lead`, `centres_note`,
`spending_more_text` ("Lihat pecahan agihan dana…"), `spending_more_button` ("Pecahan dana dan laporan"),
`news_title` ("Dari lapangan". Was also the h1 of /berita; now two separate block headings), `foot_quote` (no outer quotes), `foot_quote_cite` ("HR al-Bukhari").

**`stats`** (`Stat`, *legacy*). All text:
`students` "160", `centres` "4", `uni` "75", `years` "30+", `asof` "Mei 2026",
`caption_students`, `caption_centres`, `caption_uni`, `caption_years` (the `<dd>` texts. They contain a literal "&", so render as text).

**`donation`** (`Donation`, *legacy*). Home #sumbang:
`heading`, `lead`, `ways[] {title*req, text, tax_note}`, `fine_print`, `account_note` ("Fasa 2 (pilihan)…"), `partner_title`, `partner_text`.
(Block home-donate renders a way as `<details name="cara-sumbang" open={i===0}><summary><b>{title}</b><i aria-hidden="true"></i></summary><p>{text}{tax_note && <> <em>{tax_note}</em>.</>}</p></details>`.)
Seeded: "Sumbangan terus" + "Bayaran zakat melalui MAIPs" (tax_note "pelepasan cukai 100%"). No MAIWP.

**`programmes`** (`Programme`, *legacy*):
`heading`, `lead`, `items[] {anchor ("pendidikan"|"dakwah"|"kebajikan"; panel id = "teras-"+anchor), title*req, intro, bullets[] {text}, photo (Media)}`.

**`penaung-page`** (`PenaungPage`, *legacy*):
`hero_title`, `hero_lead`, `hero_photo` (Media), `partnership_title`, `partnership_paragraphs[] {text}`,
`problems_title`, `problems[] {text}`, `problems_closer`, `roles_title`, `roles[] {title, text}`,
`tiers_title`, `tiers_lead`, `quote` (full caption incl. its own quotes + "(Surah Saba’: 39)"),
`benefits_title`, `benefits[] {title, text}`, `form_title`, `form_lead`, `contact_role` ("Setiausaha Agung"),
`contact_name` ("Ir. Md Isa bin Daud"), `form_note`, `undecided_option` ("Belum pasti, mahu taklimat dahulu", the last `<option>` of #kat),
`done_text` (shown after "Terima kasih, <b>{name}</b>. "), `footer_quote` (no outer quotes), `footer_quote_cite` ("Surah al-Taubah: 41").

**`transparency`** (`Transparency`, *legacy*; fed both the /ketelusan blocks and the home data-spending block):
`spending_title` ("Perbelanjaan tahunan", home h2), `spending_lead` (home lead AND /ketelusan page-head lead), `page_title` (/ketelusan h1),
`areas_title`, `areas_lead`, `areas[] {name*req, percent?: number}` (8 rows, no percent seeded), `reports_title`, `reports_lead`,
`reports_caption` ("Dikemas kini setiap 3 bulan."), `trust_title` ("Anda boleh semak sendiri", home), `trust_items[] {title, text}` (6 rows, home .trust).

**`ajk-page`** (`AjkPage`, *legacy*): `title`, `lead`, `ajk_title`, `penasihat_title`.

### Collections

| slug | fields | order / notes |
|---|---|---|
| `users` (auth) | email, `name`, `role`: 'super-admin' \| 'admin' \| 'editor' \| 'penulis' | role editable by Super Admin; Admin may set Editor/Penulis only |
| `media` (upload) | `alt`*req*; sizes `thumb` 400w, `card` 800w, `large` 1600w (only made when the original is wider) | URL `/api/media/file/<name>`. Public read |
| `documents` (upload, PDF only) | — | public read, Editor+ write |
| `news` (drafts + versions) | `title`*req*, `slug` (auto from title, unique), `legacy_id` (old static id "n1"…, for `berita?id=`), `category`: 'Pendidikan'\|'Dakwah'\|'Kebajikan'\|'Malaysia'\|'Pengumuman', `date` (ISO datetime)*req*, `author`, `image` (Media), `summary`, `body` (Lexical), `_status` 'draft'\|'published' | defaultSort `-date`. Public read = published only |
| `centres` | `name`*req*, `region`, `students` (number)*req*, `note` | `orderable: true` → sort `_order` (drag in admin) |
| `spending` | `year` (number, unique)*req*, `amount` (number)*req*, `type`: 'actual'\|'projection' | sort `year` |
| `reports` | `title`*req* (use " · " for the small line), `file` (Document), `size` (auto from file if empty), `public` (bool) | `orderable` → `_order`. Public read = public only |
| `tiers` | `name`*req*, `amount` (number)*req*, `note`, `order` (old, hidden in admin) | `orderable: true` → sort `_order` (drag in admin). First = highlighted `.tier.top` |
| `committee` | `name`*req*, `position`*req*, `group`: 'ajk'\|'penasihat', `job`, `phone`, `photo` (Media), `photo_tight` (bool → `.ajk-photo.tight` zoom; seeded true for the Pengerusi), `order` (old, hidden in admin) | `orderable: true` → sort `_order` (drag in admin). First AJK = Pengerusi (`.lead-person`) |
| `enquiries` | `name`*req*, `org`, `tel`*req*, `email`*req*, `tier`, `msg`, `pdpa_consent` (bool), `status`: 'Baharu'\|'Dihubungi'\|'Selesai' (default Baharu) | REST/admin: Editor+ only. Public writes only via `createEnquiry()` |
| `pages` (drafts + versions) | `title`*req*, `slug`, `system_key` (home\|penaung\|ketelusan\|ajk\|berita, read-only), `layout` (blocks, §14.3), `footer_quote`, `footer_quote_cite`, `meta_description`, `share_image` | defaultSort `createdAt` (system pages first). §12, §14 |

Seeded slugs: `program-qurban-chiang-rai-2025`, `agihan-beras-kepada-keluarga-mualaf`, `persembahan-pelajar-di-majlis-komuniti`
(published) and `program-khatan-tahunan-di-sabah` (draft, so `/berita/program-khatan-tahunan-di-sabah` is 404).

## 4. Content helpers: `src/lib/content.ts` (server only)

All are `React.cache()`d per request. Globals use depth 1 where they have uploads.

```ts
getPayloadClient(): Promise<Payload>
getSettings(): Promise<SiteSetting>
getNavigation(): Promise<Navigation>
getSystemPage(key: SystemKey): Promise<Page | null>   // home|penaung|ketelusan|ajk|berita, draft-aware (§14.2)
getPageBySlug(slug: string): Promise<Page | null>     // [slug] pages
// getHomePage/getStats/getDonation/getProgrammes/getPenaungPage/getTransparency/getAjkPage were removed on 2026-12-08:
// the site no longer reads the legacy globals (the mappers use readOldGlobal() from src/seed/blocks/types.ts).
getCentres(): Promise<Centre[]>              // admin drag order (_order)
getSpending(): Promise<Spending[]>           // year asc
getPublishedNews(limit?: number): Promise<News[]>   // published only, -date, image populated. limit 0/undefined = all
getNewsBySlug(slug: string): Promise<News | null>   // published only
getNewsByLegacyId(id: string): Promise<News | null> // published only, by legacy_id (berita?id=n1 -> redirect)
getReports(): Promise<ReportLink[]>          // public only, _order. ReportLink = Report & { url: string ('#' if no PDF); download?: string (file name, only if PDF) }
getTiers(): Promise<Tier[]>                  // admin drag order (_order)
getCommittee(group?: 'ajk' | 'penasihat'): Promise<Committee[]>  // admin drag order (_order), photo populated
createEnquiry(input: EnquiryInput): Promise<EnquiryResult>
  // EnquiryInput = { name; org?; tel; email; tier?; msg?; pdpa_consent? }
  // EnquiryResult = { ok: true; id } | { ok: false; errors: Partial<Record<keyof EnquiryInput, string>> }
  // Validates like site.js (name req, tel >= 9 digits, email regex, tier req) with the penaung.html .err messages; saves status 'Baharu'.
  // Also: tier must be a tier name or the undecided_option of a penaung-form block on the penaung page (UNDECIDED_TIER
  // default), and pdpa_consent must be true.
```

## 5. Formatters: `src/lib/format.ts` (pure, client-safe)

```ts
fmtRM(n)        // 461722.45 -> "RM461,722.45"
fmtRMWhole(n)   // 100000 -> "RM100,000" (tier .amt)
shortRM(n)      // 461722.45 -> "462k"; 1000000 -> "1j"
isoDay(iso)     // -> "2025-06-08" in Asia/Kuala_Lumpur (for <time dateTime>)
fmtDate(iso)    // -> "8 Jun 2025", "15 Mac 2025" (Malay months)
telHref(p)      // "+6012 475 8876" -> "tel:+60124758876"
digits(s)       // "5520 3110 4857" -> "552031104857" (use for data-copy)
waHref(number, text?)  // https://wa.me/<digits>?text=<encoded>; default text = the site.js message
paragraphs(t)   // split plain text on blank lines -> string[]
initials(name)  // "Datuk Abd Rasyid bin Idris" -> "AR" (skips titles and bin/binti). For the photo fallback
img(media, size?: 'thumb'|'card'|'large'): { src, alt, width?, height? } | null
```

## 6. Shared components: `src/components` (import from `@/components`)

All server components. Plain `<a href>` everywhere (no next/link).

- `type PageKey = 'home' | 'penaung' | 'ketelusan' | 'ajk' | 'berita' | 'other'`
- `type FooterQuote = { text?: string | null; cite?: string | null }`
- `homeAnchor(current, id)`: `"#id"` on home, `"/#id"` elsewhere.
- **`<PageShell current={PageKey} footerQuote?={FooterQuote}>{children}</PageShell>`**: renders, in source order,
  `a.skip` → `p.mock-bar` (if `show_mock_bar`, link `/admin`) → `header.site-head` → `<main id="main">{children}</main>`
  → `footer.foot#hubungi` → `.give-bar` → `.toast`. **Every page uses this.** `footerQuote` comes from the page doc's
  `footer_quote` / `footer_quote_cite` (`pageFooterQuote()`; filled on home and penaung by the migration).
- `<SiteHeader current>`: nav with `aria-current="page"` on Ketelusan, Berita or Penaung. On /ajk, `.nav-drop.is-current`.
  On home the anchors are `#tentang #program #centre #ketelusan #sumbang`. Elsewhere they are `/#…`, and Ketelusan is `/ketelusan`.
- `<SiteFooter current quote?>`: `.foot-quote` (adds “ ” itself), contacts, bank, Laman links (Laporan → `#ketelusan` on home,
  `/ketelusan#laporan` on ketelusan, `/#ketelusan` elsewhere), colophon with ROS and the `/admin` link.
- `<GiveBar current>`: `.give-bar` + `.toast[role=status]`.
- **`<SpendingChart spending={Spending[]} />`**: the whole `div.chart-panel#perbelanjaan` exactly as site.js built it:
  `#chart-prev`, `#chart-next`, `.chart-readout` with `#ro-year #ro-amt #ro-type` pre-filled for the active bar,
  `.legend` (ranges computed from the data), `#chart-scroll > .chart#chart[data-grow][role=list]` with inline `grid-template-columns`,
  `.bar-col[role=listitem][tabindex=0][data-y][data-a][data-l]` (`.active` = latest actual year), `.bar-val`, `.bar-rect(.proj)` (height %),
  and `#years` (`span.proj-yr` + "*"). Wrap it yourself in the section/container and `.head`.
  Home: inside `section#ketelusan.section > .container` after the `.head`. /ketelusan: inside `section.section > .container`.
- **`<NewsCard news={News} />`**: `<article><a href><img src alt="" loading="lazy"></a><p class="meta"><time/><span>cat</span></p><h3><a/></h3><p>summary</p></article>`.
  The href is `newsHref(n)` = `/berita/<slug>`. The image falls back to `/assets/pelajar.jpg`.
- **`<NewsList news={News[]} className?="news news--home" />`**: `div#news[data-stagger]` with cards or `<p class="fine">Tiada berita lagi.</p>`.
  Home: `className="news news--home news--rail"` with `getPublishedNews(3)`. /berita: default className with `getPublishedNews()`.
- **`<ReportList reports={ReportLink[]} />`**: `ul.rep-list#reports[data-stagger]`. A title "A · B" renders as `A<small>B</small>`.
  Empty: `<li><span>Tiada laporan lagi.</span><span></span></li>`.

## 7. Scripts on every page (in the layout)

`public/ui.js` then `public/motion.js`, both `next/script strategy="afterInteractive"`. The head has the inline script that adds
`html.js` (removed after 3s if motion.js never loads). `<html lang="ms" suppressHydrationWarning>`.

**ui.js expects:**
- `.menu-btn` + `#nav`: toggles `#nav.open` and `aria-expanded`. A link tap closes it.
- `.toast`: `window.say(msg)`.
- `[data-copy="<digits>"]`: clipboard + toast "No. akaun disalin: …". Add `data-copied="Telah disalin"` so motion.js swaps the label.
- `.give-bar`: gets `.is-hidden` while `.hero .actions` or `.poster .actions` is visible.
- `#chart .bar-col` (with `data-y/-a/-l`), `#ro-year`, `#ro-amt`, `#ro-type`, `#chart-prev`, `#chart-next`, `#chart-scroll`.
- `.ajk-photo[data-initials] img`: if the photo fails to load, it is replaced by the initials (the source's inline onerror).
- `#kat` (select): a click on any `[data-tier="<tier name>"]` selects the option whose value/text equals it. `/penaung?kat=<tier name>`
  preselects on load. Use plain `<option>{name}</option>` options (value = text), keep the select **uncontrolled** (`defaultValue`).
- ui.js does NOT validate or submit the Penaung form. The penaung page owns that (server action + `createEnquiry()`).

**motion.js reads** (presence only; React renders `data-x` as `data-x="true"`, which is fine):
`data-reveal`, `data-reveal-image`, `data-stagger` (direct children get `--i`), `data-grow` (`.bar-col` children), `data-count`
(counts up to its own text, e.g. "160", "30+"), `data-parallax` (wrapper whose direct `<img>` drifts), `data-tabs="Label"` with
`[data-tab-panel]` children each holding a `[data-tab-title]` (motion.js builds `.tabs-list` and sets `hidden`), `[data-copy][data-copied]`,
`.site-head` (`.is-scrolled`), `.btn-gold` (magnetic, not inside `.give-bar`), `.menu-btn` + `#nav` (Escape closes).

## 8. Conventions for page agents

1. Since §14 the page content is built from blocks: a new section = a new block (§14.3), not route code. The 5 system
   routes only load the page doc. Do not edit shared files from a parallel agent; report the change instead.
2. Start each page with `export const dynamic = 'force-dynamic'` and set `export const metadata` (or `generateMetadata`) with the
   source `<title>`/description. Titles: "Penaung Dakwah, Ar Rahmah Malaysia", "Ketelusan kewangan, Ar Rahmah Malaysia",
   "AJK & Penasihat, Ar Rahmah Malaysia", "Berita, Ar Rahmah Malaysia", article: "<title> · Ar Rahmah Malaysia". Home uses the layout default.
3. Wrap everything in `<PageShell current="…">`. Copy the section markup from the source HTML 1:1 (classes, ids, `data-*`, aria,
   alt), and replace the text with CMS fields. Drop the old `data-t/data-src/data-tel/data-mail/data-fb/data-tt/data-wa/data-acc`
   rendering hooks (the server renders the values now), but keep `data-copy`, `data-copied`, `data-tier`, `data-req`, `data-limit`
   (harmless) and all the motion hooks.
4. Links between pages: `/`, `/penaung`, `/ketelusan`, `/ajk`, `/berita`, `/berita/<slug>`, `/admin`. Home anchors `#tentang #program #centre #ketelusan #berita #sumbang`.
5. Images: use plain `<img>` (not next/image) with `img(media, size)`. Keep the source attributes (`width`/`height` from the source
   or the media, `loading="lazy"`, `fetchPriority="high"` on the hero). Alt comes from `media.alt` unless the source used `alt=""`.
6. Text with "&" is stored as a literal "&". Render it as text (React escapes it). Never use dangerouslySetInnerHTML for CMS text.
7. Phone links: `telHref()`. Account copy: `data-copy={digits(s.bank_acc)}`. WhatsApp: `waHref(s.whatsapp, s.whatsapp_text)`.
8. Article body: `import { RichText } from '@payloadcms/richtext-lexical/react'` and
   `<div className="art-body"><RichText data={n.body} disableContainer /></div>` (paragraphs render as `<p>`).
9. Committee photo fallback: render `initials(name)` as text inside `.ajk-photo` when `photo` is empty, and put
   `data-initials` on `.ajk-photo` when it has a photo (ui.js swaps in the initials if the image fails).
10. Do not start another dev server or run `next build`. Use the shared one on :3000 (see §1).

## 9. Admin (/admin)

Goal: the client's staff (secretary, treasurer, media writer) find things by **page of the website**, in Malay, in the brand colours.

**Brand** (`src/app/(payload)/custom.scss`, light theme only via `admin.theme: 'light'`). Payload's CSS variables are overridden
(unlayered, so they beat Payload's `@layer payload-default`): `--theme-elevation-0…1000` runs from warm paper to navy ink
(400+ passes AA as text on paper), `--theme-bg` paper, `--theme-text` navy, `--theme-success-*` green, `--font-body` Public Sans,
`--style-radius-*` 4px. Targeted rules: navy side nav with paper text and a gold marker on the active item, gold primary buttons
with navy text (gold is never text on a light background), Newsreader 600 for h1/h2, gold "Tambah baharu" on lists,
"Lihat di laman" preview button with words, "Log keluar" label on the logout icon, branded login card.
Fonts: `components/Fonts.tsx` (a provider; React hoists the Google Fonts `<link>` into `<head>`, login page included).
Graphics: `components/Logo.tsx` (login: logo + "Ar Rahmah Malaysia" + "Sistem Pengurusan Kandungan"), `components/Icon.tsx` (header mark).
Meta: `titleSuffix ' · CMS Ar Rahmah'`, favicon `/assets/logo.png` (+ `public/favicon.ico`, a 64px PNG copy of the logo). `avatar: 'default'` (no Gravatar calls).

**Nav** (`src/admin/groups.ts`; group order follows the `collections` array order in payload.config.ts:
Pages, News, Campaigns, Enquiries, Centres, Spending, Reports, Tiers, Committee, Media, Documents, Users;
inside a group Payload lists collections before globals). Reorganised 2026-12-08 for the page builder (§14):

| Group | Items (slug) |
|---|---|
| (top) | Papan pemuka, Lihat laman web ↗ (`components/NavLinks.tsx`, `beforeNavLinks`) |
| Halaman | Halaman (`pages`): Laman Utama, Penaung Dakwah, Ketelusan, AJK & Penasihat, Berita (system pages, §14), then extra pages (Hubungi Kami…) |
| Berita | Berita (`news`) |
| Kempen | Kempen (`campaigns`) |
| Pertanyaan | Pertanyaan Penaung (`enquiries`) |
| Senarai data | Islamic Centre (`centres`), Perbelanjaan tahunan (`spending`), Laporan (`reports`), Kategori Penaung (`tiers`), Ahli AJK & Penasihat (`committee`) |
| Tetapan | Gambar (`media`), Fail PDF (`documents`), Pengguna admin (`users`, Super Admin and Admin), Maklumat pertubuhan & hubungan (`site-settings`), Menu laman web (`navigation`) |
| (hidden, group "Lama") | `home-page`, `stats`, `programmes`, `donation`, `transparency`, `penaung-page`, `ajk-page` (legacy, §14.5; still open by URL `/admin/globals/<slug>`) |

Penulis sees only Berita and Gambar (`hideFromPenulis`, unchanged access rules). Slugs and field names are unchanged;
only labels, groups, descriptions, tabs/rows/collapsibles (presentational, no data change) and admin options changed.
`site-settings`: the tab "Laman utama: hero & tentang" is hidden (`admin.condition: () => false`, data kept); that text is
edited in Halaman › Laman Utama. `documents` stays a separate upload collection (Reports.file points to it;
merging would change the schema), and PDFs can be uploaded straight from a Laporan.

**Dashboard** (`components/Dashboard.tsx`, `admin.components.views.dashboard`, server component): greeting + role, counters
(Pertanyaan baharu = enquiries with status Baharu, Kempen aktif = published campaigns with status Aktif, Berita diterbit,
Draf berita; each links to the filtered list), big actions (Tulis berita baharu, Tambah kempen, Lihat pertanyaan penaung,
Sunting laman utama → the home page doc, Lihat laman web ↗), then "Semua bahagian": one line per nav group (Halaman with a
chip per system page doc + Semua halaman, Berita, Kempen, Pertanyaan, Senarai data, Tetapan). No links to the hidden
legacy globals; a system-page chip is hidden while its doc does not exist. Penulis gets news-only counters, actions and groups.

**Simpler forms**: every collection/global has a Malay `admin.description` saying where it shows on the site; field descriptions only
where needed. News: `slug` read-only ("Alamat URL", auto from the title on first save), `legacy_id` hidden, list columns
Tajuk/Tarikh/Status. `hideAPIURL` on everything (no "API" tab). Array rows show their title (`components/RowLabel.tsx`:
Title/Name/Label/LabelValue/Question/TextRowLabel; TextRowLabel = the row's `text`, e.g. model steps, programme bullets,
penaung paragraphs).
**Ordering**: `centres`, `reports`, `tiers`, `committee` are `orderable` (drag ⋮⋮ in the list). `tiers`/`committee` got `_order`
on 2026-12-08 (backfilled from the old `order` numbers, AJK before penasihat); the frontend now sorts them by `_order`
(`getTiers`, `getCommittee`). A fresh DB gets `_order` from the seed's creation order.
**Preview** ("Lihat di laman") and **Pratonton langsung**: see §11. Both go through `/next/preview`, so drafts show too.

**Malay UI**: `@payloadcms/translations` 3.94 has no Malay (`my` is Burmese; `id` is Indonesian). English stays the only language and
about 242 visible strings are overridden in `src/admin/i18n-ms.ts` (`i18n.translations.en`): Simpan, Terbitkan, Simpan draf, Tambah baharu,
Cari ikut…, Padam, Log keluar, Papan pemuka, Lihat di laman, etc. Anything not listed (rare dialogs, some sort tooltips,
date month names such as "Dec") stays English. Added 2026-12-08: row menu clipboard items (Salin/Tampal baris ke/dari papan klip), `error:unableToDeleteCount`,
`validation:invalidBlock(s)`. Add keys only if they exist in `@payloadcms/translations/languages/en`.

**Document controls bar** (>1024px): items never get cut ("8 D…"); ones that do not fit wrap onto a hidden line, so
"Ditambah" and then "Kali terakhir diubah" drop out first (e.g. with Live Preview open).

**Responsive**: Payload closes the nav up to 1440px; `components/NavDesktop.tsx` (provider) re-opens it above 1024px unless the
user closed it (saved "nav" preference), and closes it after each navigation at ≤1024px (where it covers the page).
≤768px: hamburger in the header (44px), nav full screen, sidebar fields stack under the main fields, tabs scroll sideways,
list tables scroll inside their own box. Checked at 360/390/768/1024/1440 with no horizontal page overflow.
Block/array rows: the ⋯ row menu is a 44px target centred in the row header (it sat above the row before). "Tambah Blok"
picker: names wrap instead of being cut, pictures shown whole (`custom.scss`, section "Tambah Blok picker").
Known small targets left as Payload draws them: list sort arrows (18px), row checkboxes (20px), rich-text toolbar icons.

After changing admin components run `pnpm generate:importmap` (the dev server also regenerates it). After schema changes run `pnpm generate:types`.

## 10. Kempen (campaigns)

- Collection `campaigns` (group Kempen, `orderable`, drafts + autosave 800 ms, Editor+ only, hidden from Penulis).
  Fields: `title`*req*, `slug` (read-only, from the title until first publish, then fixed), `status` 'Aktif'|'Tamat',
  `end_date` (after this date the campaign is treated as Tamat, KL time), `show_on_home`, `summary`, `cover` (Media),
  `facts[]` (label/value, max 4), `body` (Lexical), `bcl_url`.
- `bcl_url` accepts the normal BCL link (`…/form/<slug>`), the embed link (`…/embed/form/<slug>`) or the whole embed code
  from BCL (Payments › Forms › Edit › Embed Code). A hook stores it as `https://<host>/embed/form/<slug>`; anything else fails
  with a Malay message. Any host works (white-label BCL domains too).
- `/kempen/<slug>`: hero (status, title, summary, "Sumbang sekarang" → `#borang`, WhatsApp share), facts strip, story,
  `#borang` with `BclEmbed` (client; one embed per page, Malay loading state, "Buka borang sumbangan" fallback after 10 s or
  without JS; with JS off the empty white frame is hidden: `html:not(.js) .bcl-embed.is-idle`), then "Kempen lain" (up to 3 other active). Tamat → note "Kempen ini telah tamat" + link to general donation.
  Empty `bcl_url` → "Borang sumbangan akan dibuka tidak lama lagi" + WhatsApp + "Cara lain menyumbang"; the hero button
  then reads "Cara menyumbang" (→ `#borang`) and the phone give-bar "Sumbang" goes to `/#sumbang`.
- BCL white-label hosts send `idse-*` postMessages instead of `bcl-*`; `BclEmbed` re-dispatches them as `bcl-*` (only from its
  own iframe) so the official script sizes the iframe.
- `/kempen`: active campaigns, then "Kempen yang telah tamat" (smaller cards). Home: "Kempen semasa" (`#kempen`, before
  `#sumbang`, up to 3 with `show_on_home`; hidden when none).
- Helpers: `getCampaigns`, `getActiveCampaigns`, `getHomeCampaigns`, `getCampaignBySlug`, `campaignEnded(c)`.
- Seed: `qurban-2027-di-utara-thailand`, `ibadah-ramadan-pelajar-mualaf` (both on home), `bantuan-musim-sejuk-orang-bukit`
  (all published, Aktif, empty `bcl_url`) and the DRAFT `ujian-embed-bcl` (Kiswah test form; 404 to the public, visible in preview).

## 11. Live preview and draft mode

- `admin.livePreview` covers `news`, `campaigns`, `pages` and every public global; breakpoints Telefon 390×844,
  Tablet 768×1024, Desktop 1440×900. The toggle reads "Pratonton langsung".
- **Tambah baharu** (news, campaigns, pages; `src/lib/new-draft.ts`): autosave makes Payload save a draft as soon as the
  create screen opens. A `beforeOperation` hook gives that draft a placeholder title ("Berita baharu" / "Kempen baharu" /
  "Halaman baharu") so it has a slug at once: Pratonton langsung and Lihat di laman work straight away, and the heading is
  not the ID. The slug follows the real title as it is typed. Clicking a placeholder title selects it, so typing replaces it
  (`admin/components/SelectPlaceholderTitle.tsx`, provider). Publishing with the placeholder title is refused. Each new
  "Tambah baharu" deletes untouched drafts older than 24 h (placeholder title, every other field empty, never published).
- URL: `/next/preview?path=<public path>&secret=<secret>` → checks the secret AND that the request has a logged-in admin
  (else 403), turns on Next `draftMode()`, redirects to the path. `/next/exit-preview?path=` turns it off.
  Secret: `PAYLOAD_PREVIEW_SECRET` or a hash of `PAYLOAD_SECRET` (`src/lib/preview.ts`).
- `isPreview()` (content.ts) = draft mode on AND an Editor, Admin or Super Admin; `inPreview()` = draft mode on AND any logged-in
  user (Penulis included). Globals, menu, Kempen and Halaman drafts need `isPreview()`; Berita drafts need `inPreview()`;
  the preview bar / refresh-on-save run on `inPreview()`. Kempen and Halaman REST read: Editor+ all, everyone else
  published only (`publishedOrEditor`). Lists (news, campaigns) always show published items only.
- `LivePreviewListener` (rendered by the layout only in preview) runs `RefreshRouteOnSave` (server re-render after each
  autosave), reveals `data-reveal` elements at once, and in a normal tab shows a "Pratonton draf" bar with "Keluar pratonton".
- Globals now have drafts + autosave too (`globalDrafts`). The public site reads the published row; editors must press
  "Terbitkan perubahan". The seed's `publishGlobals()` marks existing global content as published (run once after upgrading).
- News: autosave 800 ms (Penulis included; publishing is still blocked for them). News slug now follows the title until first
  publish (was: fixed on first save).

## 12. Halaman (page builder) and Menu laman web

(Since §14 the 5 core pages are `pages` docs too, and blocks live in area folders.)

- Collection `pages`, nav group "Halaman" (first). Extra pages: route `/<slug>`; `slug` is editable (lowercase-dash), auto
  from the title, and may not be one of `RESERVED_SLUGS` (admin, api, berita, kempen, penaung, ketelusan, ajk, home, …).
  System pages: fixed slug, served by their own routes (§14). Tabs: Kandungan (blocks + "Petikan di kaki halaman"),
  Kongsi & carian (`meta_description`, `share_image`).
- Blocks (`PAGE_BLOCKS`, `src/blocks/index.ts`, rendered by `components/RenderBlocks.tsx` with the existing site classes).
  Every block can be placed on any page. Picker groups and labels (simple Malay):
  - **Asas** (common): Hero (tajuk + gambar) `hero`, Tajuk halaman (jalur biru) `page-head`, Teks, Gambar + teks,
    Nombor besar `stats`, Butang ajakan (jalur biru), Soalan lazim. **Gambar & video**: Galeri, Video YouTube (youtube-nocookie).
    Berita terkini `latestNews` and Kad kempen `campaignCards` sit in **Senarai data**.
  - **Laman utama**: Hero laman utama `home-hero`, Tentang kami (dengan nombor) `home-about`, Visi & model pembangunan
    `home-vision`, Program (tiga teras) `home-programmes`, Cara menyumbang `home-donate`.
  - **Penaung Dakwah**: Poster atas `penaung-poster`, Kerjasama & cabaran `penaung-summary`, Peranan penaung `penaung-roles`,
    Manfaat penaung `penaung-benefits`, Borang minat Penaung `penaung-form`.
  - **Ketelusan**: Ke mana dana disalurkan `ketelusan-areas`.  **Berita**: Senarai semua berita `berita-list`.
  - **Senarai data** (list from a collection; the block holds only heading/intro/options): Jadual Islamic Centre
    `data-centres`, Carta perbelanjaan tahunan `data-spending`, Senarai laporan PDF `data-reports`, Kategori Penaung
    `data-tiers`, Senarai AJK / penasihat `data-committee`, Kempen semasa (jalur biru) `data-campaigns-home`.
  Every block shows a picture of itself in the picker (§14.3). Borang minat Penaung `penaung-form` is offered (and
  accepted on publish) only on the Penaung Dakwah page (`layout.filterOptions`, `PAGE_ONLY_BLOCKS` in Pages.ts); every other
  block can be placed on any page.
  If the first visible block is not a page-top block (Hero, Tajuk halaman, Hero laman utama, Poster, Senarai semua
  berita), a `/<slug>` page gets a plain title band.
- Seed: published `/hubungi` (hero, office text, 4 FAQs, CTA).
- Global `navigation` ("Menu laman web", Tetapan): `header[]` (label + link + optional `home_anchor` + `children[]` for a
  dropdown) and `footer[]` groups of links. Link types: Halaman, Senarai Kempen, Satu kempen, Berita, Pautan lain (URL), Facebook,
  TikTok. `home_anchor` makes the link scroll on the home page instead of leaving it. Unpublished targets are hidden.
  Seeded with the old hard-coded menu plus Kempen after Berita (header) and after Program (footer "Laman"); `SiteHeader`/`SiteFooter` keep the same markup and fall back
  to `nav-defaults.ts` when the global is empty. Change: the footer "Laporan" link now goes to `/ketelusan#laporan` on
  every page except home (was `/#ketelusan`).

## 13. Schema push notes (SQLite)

- drizzle-kit push in 3.94 fails when it must rebuild a table and add a column at once ("no such column: _status"), and on
  repeated runs complains "index … already exists". What worked: stop the dev server, back up `ar-rahmah.db`, drop any
  leftover `__new_*` table, add the missing column with `ALTER TABLE … ADD COLUMN`, then run the push again until it is
  clean (each run moves one table forward). Before production, switch to `payload migrate:create` / `migrate`.
- Known limits: opening "Tambah" with autosave creates a draft at once (see §11: placeholder title, untouched ones are
  cleaned up after 24 h); Payload's own
  "Responsive" breakpoint label (hard-coded in `@payloadcms/ui` LivePreview provider) and relative dates ("Disimpan less than
  a minute lalu": date-fns has no Malay locale that Payload can load; `id` would turn all dates Indonesian) stay English;
  real BCL payments were not tested.

## 14. Blocks on every page

Client request: "untuk setiap halaman boleh edit by block". Every page, the 5 core pages included, is a doc in the
`pages` collection built from blocks. The admin reorders, adds, removes and hides sections and edits their text in one
place (Halaman › <page>). List data stays in its own collections; shared info (bank, phone, address, ROS, social) stays
in Tetapan (`site-settings`).

### 14.1 System pages

- `src/lib/system-pages.ts` (pure): `SYSTEM_KEYS` = home, penaung, ketelusan, ajk, berita; `SYSTEM_PAGES[key]` =
  `{ slug, path, title, createdAt }`; `isSystemKey()`, `systemSlug()`, `pagePath(slug)` ("home" → "/", else "/<slug>";
  used by links.ts, RichBody, preview.ts).
- `pages.system_key` (select, sidebar, read-only, shown only when set). Field access create/update false: only the migration
  sets it (`payload.create(..., { context: { allowSystemPage: true } })`). Hook `guardSystemPages` (beforeChange) keeps
  system_key + slug fixed on update and strips system_key from any other create (also from "Salin"/duplicate).
- Slug: `slugField({ lockedSlug })` returns the fixed slug on update; slug field access `update` is false on system pages
  (read-only in the admin). `home` is now in `RESERVED_SLUGS`; `/home` → 308 to `/`. `[slug]` 404s any doc with system_key.
- Delete: `access.delete` = Editor+; for one document (`id` given) also `{ system_key: { exists: false } }`, so Payload hides
  "Padam" on system pages and DELETE /api/pages/<id> answers 403. Bulk delete from the list (no `id`) is allowed through so
  `beforeDelete` (`preventSystemDelete`, Malay 403) answers each system page: the list shows "Tidak dapat memadam 1 daripada 1
  Halaman." + the reason (was a misleading "0 Halaman berjaya dipadam."). Normal pages in the same selection are deleted.
  Penulis still has no access to `pages`.
- Admin list "Halaman" is sorted by `createdAt`; system pages get fixed 2013 dates, so they list first in the order above.
  Nav group renamed "Halaman" and moved to the top (payload.config `collections` order). The Dashboard "Halaman" group and
  per-page chips open the system page docs (a chip is hidden while its doc is missing).
- Unpublish: `beforeOperation` hook `preventSystemUnpublish` refuses "Tarik balik" (update with `_status: 'draft'` and
  no `draft` flag, by id or bulk) on system pages with a Malay 403, because the route would 404. Saving drafts/autosave works.
  The doc menu hides "Tarik balik" on system pages (`admin.components.edit.UnpublishButton` =
  `admin/components/SystemPageControls#PageUnpublishButton`); the list's bulk "Tarik balik" still shows and answers with the
  Malay 403. The slug help text says "Alamat tetap…" on system pages (`PageSlugDescription`, same file).
- The `pages` collection description is one short sentence on purpose: Payload repeats it at the top of every page's edit screen.
- Page-level fields added to `pages`: `footer_quote`, `footer_quote_cite` (collapsible "Petikan di kaki halaman", rendered
  by PageShell on any page), and the existing `meta_description` overrides the route's meta description when filled.
- Live preview / "Lihat di laman": unchanged mechanism; the home doc previews at "/".

### 14.2 Routes

`/`, `/penaung`, `/ketelusan`, `/ajk`, `/berita` (route files stay at the same place):

```tsx
export const generateMetadata = () => systemPageMetadata('ajk', META)   // META = today's title/description
const doc = asSystemPage(await getSystemPage('ajk'), 'ajk')            // draft-aware like [slug] (isPreview())
if (!doc) missingSystemPage('ajk')                                      // logs a hint + notFound()
return <SystemPageView doc={doc} />                                      // PageShell(current=key, footerQuote) + RenderBlocks
```

- `getSystemPage(key)` (content.ts): `bySlug('pages', slug, 2)` + system_key check; returns null (never throws) when the doc
  or the schema is missing.
- `SystemPageView`, `systemPageMetadata`, `asSystemPage`, `pageFooterQuote` are in `src/components/SystemPage.tsx`.
- `/berita` keeps the old `?id=` redirect in the route, then passes `searchParams={{ id }}` (unknown id) to the blocks
  (`ctx.searchParams.id`) for the "Berita tidak dijumpai" article.
- **No fallback any more** (removed 2026-12-08 after the main-DB migration): `_fallback/` is deleted. A missing system
  page doc answers 404 and logs `[pages] system page "<key>" not found…`. It can only be missing on a DB that was never
  seeded/migrated: system pages cannot be deleted or unpublished. Fix: `pnpm migrate:blocks` (or `pnpm seed` on a fresh DB).
  Decision: a stale copy of the old page (reading hidden globals nobody updates any more) would be worse than a clear 404.

### 14.3 Block registry (one folder per area, so agents never edit the same file)

Registered blocks: see §12 (19 page-specific/data blocks + 11 common). `pnpm generate:types` exports one interface per
block (`HomeHeroBlock`, `DataSpendingBlock`, …).

```
src/blocks/shared.ts                 BLOCK_GROUP, defineBlock(), about(), heading(), buttons(), buttonFields(), blockCommonFields()
src/blocks/<area>/index.ts           export const <AREA>_BLOCKS: Block[]   (areas: common, home, penaung, ketelusan, ajk, berita)
src/blocks/<area>/<name>.ts          one block config per file (common keeps its 11 in index.ts)
src/blocks/data/<name>.ts            "Senarai data" block configs
src/blocks/data/<owner>.ts           export const DATA_BLOCKS_<OWNER>: Block[]  (owner = home | penaung | ketelusan | ajk | berita)
src/blocks/data/index.ts, src/blocks/index.ts        combine only. Do not edit. index.ts throws on a duplicate slug.

src/components/blocks/types.ts       BlockContext, BlockProps<B>, BlockOf<'slug'>, BlockComponent, BlockMap, LayoutBlock
src/components/blocks/<area>/index.tsx           export const <AREA>_BLOCK_COMPONENTS: BlockMap  (slug → component)
src/components/blocks/<area>/<Name>.tsx          one component per file
src/components/blocks/data/<owner>.tsx           export const DATA_BLOCK_COMPONENTS_<OWNER>: BlockMap
src/components/blocks/index.tsx, data/index.tsx  combine only. Do not edit.
src/components/RenderBlocks.tsx                  renders pages.layout. Do not edit.
```

**Per page, create/edit only:** `src/blocks/<page>/*`, `src/components/blocks/<page>/*`, your `src/blocks/data/<page>.ts` +
your `data/<name>.ts` files, your `src/components/blocks/data/<page>.tsx` + your `data/<Name>.tsx` files,
`src/seed/blocks/<page>.ts`, your old globals (`admin.hidden`),
and files inside your route folder if a block needs a client component (e.g. penaung/InterestForm.tsx).

**Block config** (copy `src/blocks/data/committee.ts`):

```ts
export const XBlock: Block = defineBlock(
  {
    slug: 'home-hero',                 // area prefix: home-*, penaung-*, ketelusan-*, berita-*, data-*; common = unprefixed
    interfaceName: 'HomeHeroBlock',    // PascalCase + "Block" → payload-types exports it
    labels: { singular: 'Hero laman utama', plural: 'Hero laman utama' },  // simple Malay, says what the visitor sees
    admin: { group: BLOCK_GROUP.home },                                     // Asas | Gambar & video | Laman utama | Penaung Dakwah | Ketelusan | AJK & Penasihat | Berita | Senarai data
    fields: [about('Satu ayat Malay: apa bahagian ini dan di mana ia keluar.'), heading('Tajuk besar', { required: true }), ...],
  },
  { anchor: 'sumbang', pageTop: true }, // anchor = default ID for NEW blocks (only for blocks that appear once per page);
)                                       // pageTop = hero/title band ([slug] then skips its plain title band)
```

- `defineBlock` adds (do not add by hand): `hidden` ("Sorok blok ini"; its help text warns that menu links to the block's
  anchor stop working while it is hidden) and `anchor` ("ID anchor (pilihan)", validated
  lowercase/digits/-/_) in one row right after the `about` note; `disableBlockName`; the picker picture
  `admin.images.thumbnail` = `/assets/blocks/<slug>.webp`; the row label
  `admin/components/BlockRowLabel` ("01 [Label] heading · Disorok", reads `heading` or `title`). So name the main heading
  field `heading`. Blocks are collapsed by default in the editor (`layout.admin.initCollapsed`).
- **Picker pictures**: a new block needs `public/assets/blocks/<slug>.webp` (else the picker shows a broken image). Put the
  block on a page (a temporary one is fine), then `node scripts/block-thumbs.mjs <page slugs>` with the dev server running;
  it screenshots each block of those pages (1280 wide, reduced motion, header hidden) into a 600x400 WebP and lists block
  types that still have no picture. The 2026-12-08 set came from the 5 system pages, /hubungi and a temporary page (deleted).
- **Defaults for new blocks**: use a FUNCTION `defaultValue: () => '…'` for text (no DB column default, so no schema push;
  §13). The list blocks have one (`data-centres` "Islamic Centre kami", `data-tiers`, `data-reports`, `data-committee`,
  `data-spending` "Perbelanjaan tahunan"), so a block added in the admin never shows an empty heading. A default fills only
  NEW blocks: existing rows keep their null (e.g. the /ketelusan chart-only `data-spending`), and a mapper must write
  `heading: null` explicitly when it wants no heading (`src/seed/blocks/ketelusan.ts` does).
- Optional headings render only when filled (no empty `<h2>`): home-about, home-programmes, home-donate, data-centres (with
  neither heading nor intro the left column is dropped: `.container` instead of `.container.split`), the spending trust box.
- Help notes (`about()`) name list data by its admin menu path: "Senarai data › Islamic Centre / Perbelanjaan tahunan /
  Laporan / Kategori Penaung / Ahli AJK & Penasihat", shared info "Tetapan › Maklumat pertubuhan & hubungan".
- Field labels/descriptions in simple Malay; group long blocks with `collapsible` (`initCollapsed: true`) rather than tabs;
  array rows get a RowLabel (`/admin/components/RowLabel#TitleRowLabel` etc.). Keep slugs and field/array names short
  (Postgres later: table/enum names ≤ 63 chars, e.g. `_pages_v_blocks_<slug>_<array>`).
- Text with "&" is plain text (React escapes it). Never dangerouslySetInnerHTML.

**Block component** (copy `src/components/blocks/data/Committee.tsx`):

```tsx
export async function Committee({ block: b, ctx }: BlockProps<BlockOf<'data-committee'>>) {
  const members = await getCommittee(b.group)          // fetch own list data via src/lib/content.ts (React cache()d)
  return <section id={ctx.id} className="section">…</section>   // ctx.id = the anchor, on the OUTER element
}
```

- Same markup, classes, ids (via `ctx.id`), `data-*`, aria and attribute order as the old route, so `style.css`,
  `ui.js` and `motion.js` work unchanged. Put `id={ctx.id}` where the old id was (JSX attribute order = HTML order;
  e.g. old `<section id="ajk" className="section">` → `id={ctx.id}` first). Fixed inner ids (`#centres-body`, `#tiers`,
  `#chart…`, `#kat`, `#news-list-wrap`) stay hard-coded.
- `ctx`: `page` (PageKey), `path`, `id`, `first` (first visible block → h1), `index`, `preview`, `link` (LinkContext for
  `resolveHref()`; on home it turns "/#x" into "#x"), `searchParams`. Return null to render nothing.
- CMS buttons: reuse `buttons()` (config) + `Buttons` from `components/blocks/common` (renders `.actions`). Shared info:
  `getSettings()` (bank, phones, ROS, address…). Static image fallbacks (public/assets) stay as in the old route.
- RenderBlocks drops `hidden` blocks before computing `first`/`index`; unknown slugs render nothing.

**Register**: config in `src/blocks/<area>/index.ts` (or `data/<owner>.ts`), component in the matching
`src/components/blocks/<area>/index.tsx` (or `data/<owner>.tsx`), same slug. Then `pnpm generate:types` (payload-types.ts
is generated: never hand-edit; any agent may regenerate it) and `pnpm generate:importmap` only if you added an admin component.

### 14.4 Migration (`pnpm migrate:blocks`)

- `src/seed/blocks/<page>.ts` exports a `SystemPageMapper` = `async (payload) => SystemPageSeed | null`
  (`src/seed/blocks/types.ts`): `{ layout, meta_description?, footer_quote?, footer_quote_cite? }`. null = not ported (skipped).
  Read the old content with `readOldGlobal(payload, 'ajk-page')` (published copy, depth 0: uploads are ids, copy them
  as-is; `mediaId()` normalises), copy arrays with `stripIds()`, and use the old route's `||` fallbacks so an empty global
  still gives today's page. Set each block's `anchor` to today's id explicitly. `meta_description` = the route's current
  description. Layout items are typed (`LayoutBlockInput`), so field names are checked by tsc.
- `src/seed/system-pages.ts` `migrateToBlocks(payload, { force, only, dry })`: per key, skip if the mapper returns null;
  create the doc (title from SYSTEM_PAGES, fixed slug + createdAt, `_status: 'published'`) if missing; keep an existing
  one unless `force` (then layout/meta/footer quote are rebuilt from the globals). Refuses if a normal page holds the slug.
- `pnpm migrate:blocks [-- --only=ajk,home] [-- --dry] [-- --force]`. Stop the dev server first and back up ar-rahmah.db;
  the script also copies the DB to `ar-rahmah.db.before-blocks-<time>` (gitignored). Schema is pushed on connect (dev).
- **Run on the main DB on 2026-12-08**: the schema push was clean (no `__new_*` tables, no §13 workaround needed); created
  home (id 2, 9 blocks), penaung (3, 6), ketelusan (4, 4), ajk (5, 3), berita (6, 1), all published; re-run = all kept.
  Backups: `ar-rahmah.db.before-blocks-2026-12-08T05-56-30-354Z` (next to the DB) and the scratch copy `ar-rahmah.db.bak-before-blocks`.
  Every global had its latest version published (no unpublished drafts were lost).
  Text check: a script collected every non-empty string of the 8 old globals (published) and looked for it in the 5 pages'
  layouts/meta/footer quote: all found, except the `site-settings` shared info (ROS, address, phones, bank, WhatsApp,
  social, tagline, founded, status), which stays in Tetapan by design.
  Parity: `parity.py` IDENTICAL for /, /ketelusan, /ajk, /berita; /penaung differs only in Next's server-action
  `$ACTION_KEY` hash. Browser `main` HTML identical; reduced-motion screenshots identical in size, pixel noise only.
- `pnpm seed` calls `migrateToBlocks(payload, { force: FORCE })` at the end, after filling the (hidden) globals, so a fresh
  DB gets the same system pages. Note: seeding a separate test DB uploads the photos again into `media/` (-1 suffixed files):
  move them out afterwards.
- Test a mapper on a COPY: `DATABASE_URI=file:/path/copy.db pnpm migrate:blocks -- --only=<page>`, then
  `DATABASE_URI=file:/path/copy.db pnpm dev --port 3100` (only when the :3000 server is stopped: one `next dev` at a time).

### 14.5 Old globals

Content globals are NOT dropped (SQLite schema push is fragile, §13) and stay as the rollback source and the mapper input.
Once a page is ported its globals get `admin.hidden: true` (gone from the nav) and the site stops reading them (only the
mappers do). All done (nav group "Lama", `admin.hidden: true`): `home-page`, `stats`, `programmes`, `donation` (→ home),
`transparency` (→ ketelusan blocks + the home `data-spending` heading/lead/trust box), `penaung-page` (→ penaung),
`ajk-page` (→ ajk); `home-page.news_title` → both the home `latestNews` heading and the `berita-list` heading (now edited
separately). The hero/about/visi/chair fields of `site-settings` are in a hidden tab (data kept).
Rollback: restore `ar-rahmah.db.before-blocks-…` (or the scratch backup) and the pre-blocks code; with the current code,
`pnpm migrate:blocks -- --force --only=<page>` rebuilds a page from the legacy globals (drops admin edits on that page).

### 14.6 Decisions

- Centres total (`#centres-total`): computed as the sum of `centres.students` (always matches the table rows; equal to
  the stats figure today, 160). The "Jumlah pelajar aktif (<asof>)" date is a field of the centres block. The "160"
  figure in home-about is a separate text field (it may say "160+" etc.); both `asof` dates were seeded from `stats.asof`,
  so the admin updates both.
- /ketelusan = `page-head` (anchor `ketelusan`, "Kembali ke Utama") + `data-spending` (chart only) + `ketelusan-areas`
  (`#agihan`) + `data-reports` (`#laporan`; the footer link `/ketelusan#laporan` depends on it).
- /penaung = `penaung-poster` + `penaung-summary` + `penaung-roles` + `data-tiers` (`#kategori`) + `penaung-benefits` +
  `penaung-form` (`#daftar`). `data-tiers` outside /penaung links its buttons to `/penaung?kat=<name>#daftar`.
- / = `home-hero`, `home-about` (`#tentang`), `home-vision`, `home-programmes` (`#program`), `data-centres` (`#centre`),
  `data-spending` (`#ketelusan`), `latestNews` (`#berita`, 3), `data-campaigns-home` (`#kempen`, hidden when none),
  `home-donate` (`#sumbang`); footer quote from the page doc.
- /berita = `berita-list` (h1, full list, the `?id=` "Berita tidak dijumpai" article). Its fixed ids (`#news-list-wrap`,
  `#news`, `#article`) and `data-tiers`' `#tiers` repeat if the block is placed twice on one page.
- Penaung form: `createEnquiry()` accepts the `undecided_option` of every `penaung-form` block on the penaung system page
  (contract: block slug `penaung-form`, field `undecided_option`), else the old global value.
- Common `latestNews` block now renders exactly like home `#berita` (dropped the unused `pb-news` class): home uses it
  with anchor `berita`, count 3.
- `data-spending` (pre-built, shared by home and /ketelusan): heading empty = chart only (/ketelusan); heading + "bawah
  carta" + trust box = home `#ketelusan`. Both variants were checked identical to the old HTML.
- `/ajk` reference port: `page-head` (common, h1 + lead, optional button → `.head-side` like /ketelusan) +
  `data-committee` ×2 (group ajk, anchor `ajk`; group penasihat, anchor `penasihat`). HTML and screenshots identical to before.

## 15. Scheduled publish, Log aktiviti, CSV export, BCL fundraising (2026-12-09)

### 15.1 Jadualkan terbit (scheduled publish)
- `versions.drafts.schedulePublish: true` on Berita (`news`), Kempen (`campaigns`) and Halaman (`pages`). The Publish
  button gets a "Jadualkan terbit" option (date, time, publish or unpublish).
- Payload queues a `schedulePublish` job (`payload-jobs`). `jobs.autoRun` runs due jobs every minute inside the
  long-running `next start` process (RunCloud). It would not work on serverless hosting.
- The job runs as the user who scheduled it, so access rules and the Log aktiviti apply.
- Penulis cannot schedule: the `payload-jobs` beforeChange hook in payload.config.ts throws (needs `jobs.runHooks: true`).
- Scripts set `PAYLOAD_JOBS_AUTORUN=off` (`jobs.shouldAutoRun`).

### 15.2 Log aktiviti (`activity-log`, Tetapan, Super Admin + Admin only, read-only)
- `withActivityLog` / `withActivityLogGlobal` (src/lib/activity.ts) wrap every collection and global with
  afterChange/afterDelete hooks; Users also gets afterLogin.
- Actions: Cipta, Simpan draf, Terbit, Kemas kini, Padam, Log masuk, Muat turun (CSV export).
- Only logged-in users are logged (public forms, BCL webhook and seeds have no user and are skipped).
- Merging: the same user + document + action ("Simpan draf"/"Kemas kini") within 30 minutes updates one row
  (`count`, union of `changed` field labels). This keeps the 800 ms autosave from flooding the log.
- `changed` = top-level field labels whose value changed. Relations are compared by id only.
- Rows older than 365 days are deleted on each login. Logging never throws; a failure is only a warning in the server log.

### 15.3 Pertanyaan → CSV
- `GET /api/enquiries/export[?status=Baharu]` (Super Admin/Admin/Editor; Penulis and the public get 403).
- UTF-8 with BOM (Excel), Malaysia time. Cells starting with `= + - @` get a leading `'` (CSV formula injection).
- Buttons above the Pertanyaan list (`ExportEnquiries`). Each export is logged as "Muat turun".

### 15.4 Kempen › Kutipan dana + BCL webhook
- Campaign group `funding`:
  - `target` (Sasaran RM)
  - `offline` (Kutipan lain: cash, bank transfer, or money collected before the webhook was connected)
  - `show_progress`
  - `bcl_form_id` (optional manual match)
  - a `FundingStatus` UI field showing live totals and, for Super Admin/Admin, the webhook link.
- Collection `bcl-payments` ("Sumbangan BCL", group Kempen). One row per successful order (`record_id`, unique).
  - Editors read it.
  - Super Admin/Admin may add, fix or delete rows. Rows without a campaign can be assigned by hand.
  - The slug is not `donations` because the type `Donation` is already used by the legacy global.
- Webhook: `POST /api/bcl-payments/webhook?key=<key>`. Paste it in BCL: Forms › Edit › Advanced › Webhook Settings.
  - BCL does not sign webhooks or retry them.
  - Key: `BCL_WEBHOOK_KEY` from env, or else an HMAC of `PAYLOAD_SECRET`. Changing PAYLOAD_SECRET changes the URL.
  - Only `payment-success` with `is_paid=1` / `status=3` is stored. Amount is `subtotal_amount` (falling back to `amount`).
  - Duplicates are ignored.
  - Matching: `funding.bcl_form_id == formable_id`, else the same BCL form slug as the campaign's `bcl_url`.
- Public site: `CampaignProgress` (campaign hero and cards; hidden on ended cards and when no target is set).
  - total = offline + BCL rows.
  - Amounts are rounded down to whole ringgit.
  - The `%` is floored and capped at 100.

### 15.4a The client's forms are on BeriSalam, not bcl.my (2026-12-09)
- The client uses **BeriSalam** (console.berisalam.com) with its own domain `arrahmahmalaysia.org`, e.g. form
  `https://arrahmahmalaysia.org/form/ar-rahmah-malaysia`. Embed code: `<div id="idse-form" data-url="…/embed/form/<slug>">`
  + `/js/idse-encrypted-embed.js`. `parseBcl` reads the data-url, and `BclEmbed` already bridges the `idse-*` messages,
  so pasting the BeriSalam embed code into the campaign works unchanged (tested locally: form draws, iframe auto-sizes).
- All admin and site wording now says BeriSalam ("Sumbangan dalam talian"). Internal names (`bcl_url`, `bcl-payments`,
  `/api/bcl-payments/webhook`) are unchanged so no schema change.
- BeriSalam has per-form webhook settings (`donations/forms/webhook/{form}/edit`, plus Tools › Test webhook / Webhook logs),
  but its payload format is not documented to us. The webhook still counts the BCL shape. **Any call it does not count is
  saved in Log aktiviti** (Tindakan "Webhook", raw body up to 4000 chars in "Medan diubah"), so after the first real or test
  call from BeriSalam we can see the shape and adapt `parsePaidWebhook`.
- **BeriSalam payload (captured from its "Test webhook", 2026-12-09)** is now parsed by `parseBeriSalam` in
  `src/lib/bcl-webhook.ts`: counted when `transaction.transaction_status === 'Successful'`; id = `transaction.transaction_id`
  (e.g. `D-1234`); amount = sum of `donation[].donation_total` (else `transaction_amount`); time = `transaction_datetime`
  (MYT); campaign = the campaign whose form link slug equals `form.form_code`. `module: 'Webhook_Test'` is never counted
  (it lands in Log aktiviti). Copies in Log aktiviti hide `participant`, `custom_fields`, `manual_bank_transfer` and the key.
- If one BeriSalam form is used by several campaigns, payments go to the first match; give each campaign its own form.
- **Payments inside the campaign (2026-12-09):** Kempen › Kutipan dana now has a `join` field `funding.payments`
  ("Sumbangan diterima": date, order no., RM, source; newest first, 20 per page, no create button). It is virtual (no column).
  Field access: staff only (Penulis and the public API never get it); the site queries use `joins: false`.
  The "Sumbangan dalam talian" menu is now hidden except for Super Admin/Admin (to fix unmatched payments).
  `funding.bcl_form_id` is hidden (BCL-only; column kept so schema sync drops nothing).

### 15.5 Schema sync on deploy (`pnpm schema:sync`, runs first in `pnpm build`)
- Payload only pushes schema changes in dev mode. The server runs production, so `scripts/sync-schema.ts` does it
  before every build.
- The script:
  1. Copies the DB to `<db folder>/backups/` (keeps 10).
  2. Asks Drizzle Kit for the diff and prints each statement.
  3. Stops with exit 1 on data loss, so the deploy fails and the old release stays live.
  4. Runs the statements itself, skipping only "CREATE INDEX … already exists" (the §13 bug).
  5. Loops until up to date (max 3 passes: new relation columns cause one table rebuild on the next pass).
- Tested on a copy of the pre-change DB: first run 35 + 38 statements, second run "already up to date",
  integrity_check ok, row counts unchanged.

## 16. Campaigns follow BeriSalam by themselves (2026-12-21)

The client wants to create forms in BeriSalam only, with no link or webhook to paste in the CMS.

- **Source:** BeriSalam's public API `GET https://console.berisalam.com/api/frontend-app/forms/organisation-info/<org id>`
  lists the organisation's active forms (title, code, link, target, sum of successful payments). The route was broken
  in BeriSalam until `webimpian-fintech/berisalam` 08b07099 (live 2026-12-21). Org id `pertubuhan_arrahmah_malaysia`.
  Env overrides (optional): `BERISALAM_ORG_ID`, `BERISALAM_API_BASE`, `BERISALAM_FORM_HOSTS` (default `arrahmahmalaysia.org`).
- **Sync** (`src/lib/berisalam-sync.ts`): task `berisalamSync` every 3 minutes (queue `berisalam`), and the
  "Segerakkan sekarang" button in the Kempen list (`POST /api/campaigns/berisalam-sync`).
  - Active form without a campaign -> new **published** campaign (title, form link, summary from the form text).
  - Active campaign whose form is no longer active -> `Tamat` + hidden flag `berisalam_closed`.
  - Form active again -> reopens only campaigns the sync closed (not ones staff ended by hand).
  - BeriSalam down -> nothing changes. Campaigns on another host (pasted by hand) are never touched.
  - One sync at a time inside the process, so the button and the task never make two campaigns.
- **Totals without webhook:** `getCampaignProgress` uses max(webhook payments, BeriSalam sum) + "Kutipan lain".
  Target = campaign "Sasaran", else the form's target in BeriSalam. List cached 60 s and one call at a time, so pages
  call BeriSalam at most once a minute (~2 calls/min worst case with the task; BeriSalam allows 60/min per IP). When
  BeriSalam is down, pages show the last good list for a minute instead of retrying (`src/lib/berisalam.ts`).
  The webhook is now optional: only needed for the per-donor "Sumbangan diterima" list.
- **Admin:** box above the Kempen list (`BeriSalamSync.tsx`) lists forms -> campaigns; FundingStatus shows BeriSalam
  figures. `GET /api/campaigns/berisalam-forms` (staff only).
- **Schema:** adds `campaigns.berisalam_closed` (+ version column) and `payload_jobs.meta`. Additive only.
- **Mobile:** both admin boxes checked at 360/390/1280 px with Playwright: no sideways scroll, tap targets 44 px.
- **Tests:** `tests/int/berisalam.int.spec.ts` (10, fake Payload + mocked fetch, incl. the outage cache).

## 17. Admin menu on phones and tablets (2026-12-21)

- At 1024px and below, the admin menu is a drawer from the left (max 320px), not a full-screen sheet. The page behind is dimmed. Tapping it, the X button or Escape closes the menu (backdrop + Escape are in `NavDesktop.tsx`; styles at the end of `custom.scss`).
- The drawer has a fixed "MENU" top bar with a 44px close button. "Papan pemuka" and "Lihat laman web" sit side by side, groups are split by thin lines, and every row is at least 44px tall.
- The page you are on is a gold bar in the menu (all screen sizes), so it is easy to see.
- Fixed a layout bug: with the nav as a fixed drawer, the page column had 0 width. The grid now gives the page the full width at ≤1024px.

## 18. Campaign content from BeriSalam (2026-12-22)

The sync (§16) now also copies the form's content, not only the link (code: `src/lib/berisalam-content.ts`).

| BeriSalam (API field) | Campaign field |
|---|---|
| `descriptions`, first paragraph | Ringkasan (plain text, max 300 characters) |
| `descriptions`, all of it | Kisah kempen (rich text: paragraphs, bold, lists, links; converted with Payload's `convertHTMLToLexical`) |
| `thumbnail` (https only, image, max 8 MB) | Gambar utama (copied into Gambar as `berisalam-<file>`) |
| `campaigns.data[].end_date` (latest, only if every BeriSalam campaign in the form has one) | Tarikh tutup |

Rules:
- BeriSalam fills a field only while it is **empty** on the website. What the admin writes in the CMS is never overwritten.
- The hidden JSON field `berisalam_src` remembers what was copied (description hash, picture link, end date). A field the admin cleared on purpose is filled again only when BeriSalam's content changes.
- The end date follows BeriSalam. When BeriSalam drops the date, only the date BeriSalam gave is cleared; a date set by hand stays.
- Only running campaigns (Aktif, or being reopened) get content. A campaign ended by hand is left alone.
- `jsdom` moved from devDependencies to dependencies (the converter needs it on the server). `src/types/jsdom.d.ts` types the bit we use.

Checked: 16 BeriSalam int tests (6 new) pass. On localhost against a stand-in API (description with bold + list, picture, end date 31 Mar 2027): one sync filled summary, story, picture and end date; a second sync changed nothing.

## 19. Pictures, own HTML, menu headers (2026-12-24)

**Pictures follow the focal point.** Gambar › Sunting gambar › *Titik fokus* is stored by Payload (`focal_x`, `focal_y`).
`img()` in `src/lib/format.ts` now returns `fit`; every cropped `<img>` on the site gets `{...imgFit(pic)}`, which sets
`--fx`/`--fy` when the point is not the middle (50/50). The CSS uses `object-position: var(--fx,50%) var(--fy,…)` (and the
same as `transform-origin` for the small zoom on the Chairman photo and the parallax). Defaults: centred; people photos keep
the top (AJK 15%, Chairman 0%). The odd fixed crops (62% hero, 1.32× Chairman zoom with origin 38% 30%) are gone. AJK
photos are 4:5 (they were square and cut off the body). To fix one picture: set its focal point in Gambar, no code.

**Own HTML.** Two ways, both cleaned on save by `src/lib/html-sanitize.ts` (jsdom, allow-list; tests in
`tests/int/html-sanitize.int.spec.ts`):
- Block **"HTML sendiri"** (group Asas, `src/blocks/common`): one section among the other blocks; width normal or full.
- Page option **Kandungan › "Bina halaman dengan" = HTML penuh** (`pages.content_mode` = `html`, `pages.page_html`): one HTML
  replaces all blocks between the site menu and footer. The blocks are kept; switch back to "Blok" to use them again.

Kept: layout and text tags, tables, `img`/`picture`/`video`, links, `class`/`id`/`style`/`data-*`/`aria-*`, `<style>` (also
from a whole pasted document's `<head>`), iframes from YouTube, Vimeo and Google Maps. Removed: `<script>`, `on…` handlers,
forms and inputs, `svg`/`object`/`embed`, other iframes, `javascript:` and non-picture `data:` addresses, CSS `@import`,
`expression()`, unsafe `url()`. `target=_blank` links get `rel=noopener noreferrer`. Limit 3 MB.
On the site it renders in a **Shadow DOM** (`src/components/HtmlEmbed.tsx`, declarative `<template shadowrootmode>` so it
shows without JS): pasted CSS cannot restyle the site header or footer, and the site CSS does not change the pasted design.
A page in HTML mode still gets a hidden `<h1>` with the page title.

**Admin menu headers.** Group headers (Halaman, Berita, Kempen…) are gold in the title font (Newsreader); the items under
them are white sans, indented under a thin gold line. Active item: gold pill (§17). CSS at the end of `custom.scss`.

**Home hero photo and slider (2026-12-24).** The photo now sits inside the page width (6 of 12 columns, 3:2, all corners
rounded); it used to run off the right edge of the screen, which looked cut off on wide screens. The hero height is capped
(40rem) so tall screens have no big empty band. Hero laman utama › **Gambar tambahan (slider)** (`slides`, up to 5, each
picture + caption): when filled, `HeroSlider.tsx` cross-fades every 6 s with a slow zoom, dots with a progress fill, arrows
(on hover; always on touch) and a pause button. It waits on hover/focus and while the tab is hidden; with "reduce motion" it
never moves by itself. One picture only = the old still photo with parallax. The caption follows the active slide.

## 20. Admin: logo, profile, e-mail, status labels, dashboard money, enquiry notices (2026-12-24)

- **Menu.**
  - The logo sits at the top of the side menu (NavLinks.tsx). On desktop it is in the empty row beside "<".
  - "Log keluar" is a red, full-width button.
  - Above it is a profile card (NavProfile.tsx): photo or initials, name, role, and "Profil saya" (/admin/account).
  - "Lihat laman web" moved to the top bar, right side (ViewSite.tsx, `admin.components.actions`).
- **Breadcrumb and back button.**
  - The breadcrumb row is hidden.
  - In its place, "← Kembali ke …" (BackButton.tsx, a provider using a portal) goes one level up: document → list, list / global / profile → Papan pemuka.
- **Profile photo.**
  - `users.photo` is an upload field to the new hidden `profile-photos` collection (media/profile, 256px `avatar` size).
  - Only logged-in users can read the photos; only the owner or Admin can change them.
  - The top-right avatar is Avatar.tsx, which shows initials when there is no photo.
  - The "Payload Settings" box is now "Tetapan paparan". Its language picker is hidden, since Malay is the only language.
- **Lupa kata laluan (reset by e-mail).**
  - Payload's own /admin/forgot → e-mail → /admin/reset/<token>, with a Malay e-mail (Users.ts). The link is valid for 1 hour.
  - E-mail goes through `@payloadcms/email-nodemailer`, but only when `SMTP_HOST` is set (see `.env.example`: SMTP_*, EMAIL_FROM*).
  - Without SMTP, the e-mail is printed in the server log.
- **New Penaung enquiries are noticed.**
  - A red number on "Pertanyaan Penaung" in the menu (NewEnquiryBadge.tsx; it checks every minute).
  - A red alert at the top of the dashboard with the 3 newest.
  - An e-mail to `ENQUIRY_NOTIFY_TO`, or to every Super Admin and Admin (src/lib/notify-enquiry.ts). It never blocks the form.
- **Status labels in lists.**
  - `status`, `role` and the draft status (`_status`) show as coloured labels; tick boxes show "✓ Ya" / "Tidak" instead of true/false.
  - This is done by `withListCells()` (src/admin/list-cells.ts) and Cells.tsx.
- **Dashboard money.**
  - "Kutipan kempen" shows the total of all published campaigns, the total of active campaigns only, and every campaign ranked by amount collected, with a progress bar.
  - It uses `getCampaignTotals()` (src/lib/content.ts), the same sum as the site.
- **Rename.** "Sumbangan dalam talian" is now "Penyumbang".

## 21. Bell, wide dashboard, Panduan downloads (2026-12-24)

- **Bell.**
  - NotificationBell.tsx in the top bar replaces the red box on the dashboard.
  - It shows a red count of "Baharu" Penaung enquiries and opens the 5 newest. It checks every minute.
  - The red number on the menu item stays.
- **Dashboard on wide screens (≥1400px).** A right column holds three lists:
  - Pertanyaan terbaru, any status, shown as labels.
  - Aktiviti terkini: the last 6 changes, without log-ins (Admin and up only).
  - Panduan & latihan.
  - Between 900 and 1399px these sit under the main column as cards.
- **Panduan.**
  - `GET /api/panduan/manual` and `/api/panduan/slide` serve the PDFs in `/panduan` (repo folder, not public) to logged-in users only; anyone else gets 401.
  - `?lihat` opens the file in the browser; without it, the file downloads.
  - It is reached from the "Panduan" button in the top bar (HelpButton.tsx) and from the dashboard.
  - Rebuild the PDFs in `ar-rahmah-manual`, then copy them here.
- "Papan pemuka" has a house icon; the initials avatar is centred.
