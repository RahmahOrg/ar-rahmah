/* "Tambah baharu" with autosave (Berita, Kempen, Halaman). Server side of the config only.
 *
 * With autosave on, Payload saves an empty draft the moment "Tambah baharu" opens. Without help that draft has
 * no title (the page heading shows its ID, e.g. "7") and no slug (so "Pratonton langsung" / "Lihat di laman"
 * have nothing to show until a title is typed), and unused drafts pile up in the list.
 *
 * - A new draft without a title gets a placeholder title ("Kempen baharu"). The slug follows it, so the preview
 *   works straight away; the slug keeps following the title the editor types until the first publish.
 * - Publishing with the placeholder title is refused (placeholderTitleValidate).
 * - Each "Tambah baharu" also deletes untouched drafts older than a day: placeholder title, nothing else filled
 *   in, never published.
 * - In the admin, clicking into a placeholder title selects it, so typing replaces it
 *   (admin/components/SelectPlaceholderTitle.tsx).
 */
import type { CollectionBeforeOperationHook, PayloadRequest, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'
import { PLACEHOLDER_TITLE } from './new-draft-titles'

type DraftCollection = keyof typeof PLACEHOLDER_TITLE
type Doc = Record<string, unknown>

/** Untouched drafts older than this are removed when someone opens "Tambah baharu" again. */
const STALE_MS = 24 * 60 * 60 * 1000

/** True when a Lexical value has no text, image or other node (null, or only empty paragraphs). */
export function richTextEmpty(value: unknown): boolean {
  const children = (value as { root?: { children?: Array<{ type?: string; children?: unknown[] }> } } | null)?.root?.children
  if (!children?.length) return true
  return children.every((c) => c.type === 'paragraph' && !c.children?.length)
}

const blank = (v: unknown) => v === null || v === undefined || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.length === 0)

/** What counts as "nothing filled in" besides the placeholder title. */
const EMPTY: Record<DraftCollection, (d: Doc) => boolean> = {
  news: (d) => blank(d.summary) && blank(d.image) && blank(d.author) && richTextEmpty(d.body),
  campaigns: (d) => blank(d.summary) && blank(d.cover) && blank(d.facts) && blank(d.bcl_url) && richTextEmpty(d.body),
  pages: (d) => blank(d.layout) && blank(d.meta_description) && blank(d.share_image),
}

async function removeStaleEmptyDrafts(req: PayloadRequest, collection: DraftCollection): Promise<void> {
  const cutoff = new Date(Date.now() - STALE_MS).toISOString()
  // draft: true reads the latest version of each document, i.e. what the editor last autosaved.
  const found = await req.payload.find({
    collection,
    draft: true,
    depth: 0,
    limit: 25,
    pagination: false,
    overrideAccess: true,
    req,
    where: { and: [{ title: { equals: PLACEHOLDER_TITLE[collection] } }, { updatedAt: { less_than: cutoff } }] },
  })
  for (const doc of found.docs as unknown as Doc[]) {
    if (doc._status === 'published' || !EMPTY[collection](doc)) continue
    const published = await req.payload.countVersions({
      collection,
      req,
      where: { and: [{ parent: { equals: doc.id } }, { 'version._status': { equals: 'published' } }] },
    })
    if (published.totalDocs > 0) continue
    await req.payload.delete({ collection, id: doc.id as number, overrideAccess: true, req })
  }
}

/** beforeOperation hook for the collection: placeholder title on new drafts + clean-up of old untouched ones. */
export function newDraftHook(collection: DraftCollection): CollectionBeforeOperationHook {
  return async ({ args, operation, req }) => {
    if (operation !== 'create') return args
    const a = args as { data?: Doc; draft?: boolean }
    if (!a.draft || !a.data) return args
    const title = typeof a.data.title === 'string' ? a.data.title.trim() : ''
    if (title) return args
    a.data = { ...a.data, title: PLACEHOLDER_TITLE[collection] }
    try {
      await removeStaleEmptyDrafts(req, collection)
    } catch (err) {
      req.payload.logger.warn({ err, msg: `Could not remove old empty ${collection} drafts` })
    }
    return args
  }
}

/** Title validation: the normal required check, and no publishing with the placeholder title. Drafts are not validated. */
export const placeholderTitleValidate =
  (collection: DraftCollection): TextFieldSingleValidation =>
  (value, args) => {
    const ph = PLACEHOLDER_TITLE[collection]
    if (typeof value === 'string' && value.trim() === ph) return `Tukar tajuk "${ph}" kepada tajuk sebenar sebelum menerbitkan.`
    return text(value, args)
  }
