import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { APIError, buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { msOverrides } from './admin/i18n-ms'
import { withListCells } from './admin/list-cells'
import { panduanEndpoint } from './lib/panduan'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { ProfilePhotos } from './collections/ProfilePhotos'
import { Documents } from './collections/Documents'
import { News } from './collections/News'
import { Centres } from './collections/Centres'
import { Spending } from './collections/Spending'
import { Reports } from './collections/Reports'
import { Tiers } from './collections/Tiers'
import { Committee } from './collections/Committee'
import { Enquiries } from './collections/Enquiries'
import { Campaigns } from './collections/Campaigns'
import { Pages } from './collections/Pages'
import { ActivityLog } from './collections/ActivityLog'
import { BclPayments } from './collections/BclPayments'

import { SiteSettings } from './globals/SiteSettings'
import { HomePage } from './globals/HomePage'
import { Stats } from './globals/Stats'
import { Donation } from './globals/Donation'
import { Programmes } from './globals/Programmes'
import { PenaungPage } from './globals/PenaungPage'
import { Transparency } from './globals/Transparency'
import { AjkPage } from './globals/AjkPage'
import { Navigation } from './globals/Navigation'
import { globalDrafts } from './globals/shared'
import { withActivityLog, withActivityLogGlobal } from './lib/activity'
import { roleOf } from './access'
import { syncBeriSalamCampaigns } from './lib/berisalam-sync'
import { COLLECTION_PATHS, GLOBAL_PATHS, LIVE_PREVIEW_BREAKPOINTS, previewURL, publicPath } from './lib/preview'

/** Staff never need the "API" tab on edit screens. */
function hideApiTab<T extends { admin?: object }>(entity: T): T {
  return { ...entity, admin: { ...entity.admin, hideAPIURL: true } }
}

/** Every global drives a public page: drafts + autosave so changes can be previewed before publishing. */
function withDrafts<T extends object>(global: T): T {
  return { ...global, versions: globalDrafts }
}

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    // Brand: light theme only (navy / gold / paper). Styles in src/app/(payload)/custom.scss.
    theme: 'light',
    // Top-right account button: the user's own profile photo, or their initials (no Gravatar requests).
    avatar: { Component: '/admin/components/Avatar#Avatar' },
    dateFormat: 'd MMM yyyy, h:mm a',
    meta: {
      titleSuffix: ' · CMS Ar Rahmah',
      description: 'Sistem pengurusan kandungan Pertubuhan Ar Rahmah Malaysia',
      icons: [{ rel: 'icon', type: 'image/png', url: '/assets/logo.png' }],
    },
    components: {
      graphics: {
        Logo: '/admin/components/Logo#Logo',
        Icon: '/admin/components/Icon#Icon',
      },
      providers: [
        '/admin/components/Fonts#Fonts',
        '/admin/components/NavDesktop#NavDesktop',
        '/admin/components/SelectPlaceholderTitle#SelectPlaceholderTitle',
        '/admin/components/NewEnquiryBadge#NewEnquiryBadge',
        '/admin/components/BackButton#BackButton',
      ],
      beforeNavLinks: ['/admin/components/NavLinks#NavLinks'],
      afterNavLinks: ['/admin/components/NavProfile#NavProfile'],
      // Top bar, right side, beside the profile photo.
      actions: ['/admin/components/NotificationBell#NotificationBell', '/admin/components/HelpButton#HelpButton', '/admin/components/ViewSite#ViewSite'],
      views: {
        dashboard: { Component: '/admin/components/Dashboard#Dashboard' },
      },
    },
    // Live Preview ("Pratonton langsung"): the public page in an iframe beside the form, refreshed on every
    // autosave. Server-side pattern (RefreshRouteOnSave + Next Draft Mode), see src/lib/preview.ts.
    livePreview: {
      collections: Object.keys(COLLECTION_PATHS),
      globals: Object.keys(GLOBAL_PATHS),
      breakpoints: LIVE_PREVIEW_BREAKPOINTS,
      url: ({ data, collectionConfig, globalConfig }) => {
        const path = publicPath({ collection: collectionConfig?.slug, global: globalConfig?.slug, data })
        return path ? previewURL(path) : null
      },
    },
  },
  // E-mail (password reset "Lupa kata laluan?"): SMTP from the environment. Without SMTP_HOST Payload only prints the
  // e-mail in the server log (fine on localhost). See .env.example and BUILD-NOTES section 20.
  ...(process.env.SMTP_HOST
    ? {
        email: nodemailerAdapter({
          defaultFromAddress: process.env.EMAIL_FROM || 'no-reply@arrahmahmalaysia.org',
          defaultFromName: process.env.EMAIL_FROM_NAME || 'CMS Ar Rahmah',
          transportOptions: {
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: Number(process.env.SMTP_PORT || 587) === 465,
            auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
          },
        }),
      }
    : {}),
  // GET /api/panduan/manual | /slide: the training PDFs for logged-in staff (src/lib/panduan.ts).
  endpoints: [panduanEndpoint],
  // Malay UI: Payload ships no "ms" language. English stays the only language (Payload's default)
  // and its visible strings are overridden with Malay in src/admin/i18n-ms.ts.
  i18n: {
    fallbackLanguage: 'en',
    translations: { en: msOverrides },
  },
  // Collection order sets the nav group order: Halaman, Berita, Kempen, Pertanyaan, Senarai data, Tetapan (BUILD-NOTES §9).
  // Every collection/global is wrapped with the Log aktiviti hooks (src/lib/activity.ts, BUILD-NOTES §15).
  collections: [Pages, News, Campaigns, BclPayments, Enquiries, Centres, Spending, Reports, Tiers, Committee, Media, Documents, Users, ProfilePhotos, ActivityLog]
    .map(hideApiTab)
    .map(withListCells)
    .map(withActivityLog),
  globals: [HomePage, Stats, Programmes, Donation, Transparency, PenaungPage, AjkPage, SiteSettings, Navigation]
    .map(hideApiTab)
    .map(withDrafts)
    .map(withActivityLogGlobal),
  // "Jadualkan terbit" (versions.drafts.schedulePublish on Berita, Kempen, Halaman) queues a job; this runs due jobs
  // every minute inside the long-running Next.js server (RunCloud). Not for serverless hosting.
  jobs: {
    autoRun: [
      { cron: '* * * * *', allQueues: true },
      // Schedules and runs the BeriSalam sync below (its own queue, so the schedule is picked up).
      { cron: '* * * * *', queue: 'berisalam' },
    ],
    tasks: [
      {
        // New BeriSalam forms -> new campaigns; switched-off forms -> "Tamat" (src/lib/berisalam-sync.ts).
        slug: 'berisalamSync',
        label: 'Segerakkan kempen dengan BeriSalam',
        retries: 0,
        schedule: [{ cron: '0 */3 * * * *', queue: 'berisalam' }],
        outputSchema: [
          { name: 'ok', type: 'checkbox' },
          { name: 'summary', type: 'text' },
        ],
        handler: async ({ req }) => {
          const r = await syncBeriSalamCampaigns(req.payload)
          const summary = r.ok
            ? `baharu ${r.created.length}, dikemas kini ${r.updated.length}, tamat ${r.closed.length}, dibuka semula ${r.reopened.length}`
            : r.error
          return { output: { ok: r.ok, summary } }
        },
      },
    ],
    // Needed for the Penulis guard below. Job volume here is tiny (a few scheduled publishes), so the cost is nil.
    runHooks: true,
    // Scripts (scripts/sync-schema.ts, seeds) set PAYLOAD_JOBS_AUTORUN=off so they never run jobs.
    shouldAutoRun: () => process.env.PAYLOAD_JOBS_AUTORUN !== 'off',
    jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
      ...defaultJobsCollection,
      hooks: {
        ...defaultJobsCollection.hooks,
        beforeChange: [
          ...(defaultJobsCollection.hooks?.beforeChange ?? []),
          // Penulis cannot publish, so they cannot schedule a publish either (the job would fail later, unseen).
          async ({ data, operation, req }) => {
            if (operation !== 'create' || data?.taskSlug !== 'schedulePublish') return data
            const u = data?.input?.user as { relationTo?: string; value?: number | string } | undefined
            if (u?.relationTo === 'users' && u.value !== undefined) {
              const who = await req.payload.findByID({ collection: 'users', id: u.value, depth: 0, overrideAccess: true }).catch(() => null)
              if (roleOf(who) === 'penulis') {
                throw new APIError('Penulis tidak boleh menjadualkan terbit. Simpan sebagai draf; Editor atau Admin akan menerbitkannya.', 403, null, true)
              }
            }
            return data
          },
        ],
      },
    }),
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || 'file:./ar-rahmah.db',
    },
  }),
  sharp,
  plugins: [],
})
