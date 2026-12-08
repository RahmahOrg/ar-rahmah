import type { CollectionSlug, Field, FieldHook, PayloadRequest } from 'payload'
import { slugify } from '../lib/slugify'

/** Single-segment paths that already belong to the site or the framework; a CMS page may not use them. */
export const RESERVED_SLUGS = [
  'admin',
  'api',
  'home', // the home system page doc; served at "/"
  'berita',
  'kempen',
  'penaung',
  'ketelusan',
  'ajk',
  'index',
  'next',
  '_next',
  'media',
  'favicon',
  'assets',
] as const

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** First free slug: base, base-2, base-3… (checked against the main table, where the unique index lives). */
async function uniqueSlug(req: PayloadRequest, collection: CollectionSlug, base: string, id?: number | string): Promise<string> {
  for (let i = 1; i < 50; i++) {
    const candidate = i === 1 ? base : `${base}-${i}`
    const clash = await req.payload.db.findOne({
      collection,
      req,
      where: { and: [{ slug: { equals: candidate } }, ...(id ? [{ id: { not_equals: id } }] : [])] },
    })
    if (!clash) return candidate
  }
  return `${base}-${Date.now()}`
}

type Options = {
  collection: CollectionSlug
  /** Pages: the admin may type their own address. News/Kempen: read-only, always from the title. */
  editable?: boolean
  reserved?: readonly string[]
  description?: string
  /** Fixed slug for some docs (system pages): returns the slug to force, or undefined for a normal doc. */
  lockedSlug?: (doc: Record<string, unknown> | undefined) => string | undefined
}

/**
 * "Alamat URL" slug.
 * - Follows the title while the document has never been published (autosave writes a draft on every pause,
 *   so "from the first save" would freeze the first letters typed).
 * - Frozen once published, so shared links keep working.
 * - Kept unique (adds -2, -3…). Pages: a typed slug is respected; reserved words are refused on publish.
 */
export function slugField({ collection, editable = false, reserved = [], description, lockedSlug }: Options): Field {
  const hook: FieldHook = async ({ value, data, originalDoc, operation, req }) => {
    // Locked: an existing system page keeps its slug; a new one only when the migration creates it (req.context).
    const locked =
      (operation === 'update' ? lockedSlug?.(originalDoc as Record<string, unknown> | undefined) : undefined) ??
      (req.context?.allowSystemPage ? lockedSlug?.(data as Record<string, unknown> | undefined) : undefined)
    if (locked) return locked
    const id = (originalDoc as { id?: number | string } | undefined)?.id
    const prevSlug = (originalDoc as { slug?: string | null } | undefined)?.slug || ''
    const prevTitle = (originalDoc as { title?: string | null } | undefined)?.title || ''
    const title = (data?.title as string | undefined) ?? prevTitle
    const typed = typeof value === 'string' ? slugify(value) : ''

    let published = false
    if (id) {
      const main = (await req.payload.db.findOne({ collection, req, where: { id: { equals: id } } })) as { _status?: string; slug?: string } | null
      published = main?._status === 'published'
      if (published && !editable && main?.slug) return main.slug
    }

    if (editable && typed) {
      // Auto mode = the slug still is what the previous title produced (maybe with a -2 / -halaman suffix).
      const auto = slugify(prevTitle)
      const strip = (x: string) => x.replace(/-(\d+|halaman)$/, '')
      const wasAuto = !prevSlug || prevSlug === auto || strip(prevSlug) === auto
      const isAuto = typed === prevSlug && wasAuto
      // Typed by hand, or already public: keep it (validation reports reserved words / bad format on publish).
      if (published || !isAuto) return typed === prevSlug ? typed : uniqueSlug(req, collection, typed, id)
    }

    let base = slugify(title || '') || typed
    if (!base) return prevSlug || null
    if (reserved.includes(base)) base = `${base}-halaman`
    return base === prevSlug ? base : uniqueSlug(req, collection, base, id)
  }

  return {
    name: 'slug',
    type: 'text',
    label: 'Alamat URL',
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      readOnly: !editable,
      description:
        description ||
        (editable
          ? 'Dijana daripada tajuk. Boleh ditukar (huruf kecil, nombor dan "-"). Selepas diterbitkan, elakkan menukarnya supaya pautan lama tidak rosak.'
          : 'Dijana automatik daripada tajuk, dan kekal selepas diterbitkan.'),
    },
    hooks: { beforeValidate: [hook] },
    ...(editable
      ? {
          validate: (val: unknown, args: { data?: Record<string, unknown> }) => {
            if (val === null || val === undefined || val === '') return true
            const v = String(val)
            // System pages keep their reserved slug (the hook above makes sure only they can have it).
            if (lockedSlug && lockedSlug(args?.data) === v) return true
            if (!SLUG_RE.test(v)) return 'Guna huruf kecil, nombor dan "-" sahaja, cth. hubungi-kami.'
            if (reserved.includes(v)) return `"${v}" sudah digunakan oleh laman ini. Pilih alamat lain.`
            return true
          },
        }
      : {}),
  } as Field
}
