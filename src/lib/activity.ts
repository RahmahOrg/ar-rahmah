/* Log aktiviti: who changed what, and when (BUILD-NOTES §15).
 *
 * Every collection and global gets afterChange / afterDelete hooks (withActivityLog / withActivityLogGlobal in
 * payload.config.ts). Only actions by a logged-in admin user are logged: public form posts, BCL webhooks and seed
 * scripts run without a user and are skipped. Scheduled publishing runs as the user who scheduled it, so it is logged.
 *
 * Autosave fires every 800 ms while someone types, so draft saves and plain updates are merged: the same person,
 * the same document and the same action within MERGE_WINDOW_MS update one row (count + changed fields) instead of
 * adding a new one.
 */
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  Field,
  GlobalAfterChangeHook,
  GlobalConfig,
  PayloadRequest,
} from 'payload'

export const ACTIVITY_SLUG = 'activity-log'
const MERGE_WINDOW_MS = 30 * 60 * 1000
/** Rows older than this are removed (on each login). */
export const RETENTION_DAYS = 365

export const ACTIVITY_ACTIONS = [
  { label: 'Cipta', value: 'create' },
  { label: 'Simpan draf', value: 'draft' },
  { label: 'Terbit', value: 'publish' },
  { label: 'Kemas kini', value: 'update' },
  { label: 'Padam', value: 'delete' },
  { label: 'Log masuk', value: 'login' },
  { label: 'Muat turun', value: 'export' },
  { label: 'Webhook', value: 'webhook' },
] as const
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number]['value']

const MERGEABLE: ActivityAction[] = ['draft', 'update']
const SKIP_FIELDS = new Set(['id', 'createdAt', 'updatedAt', '_status', '_order', 'hash', 'salt', 'password'])

type Labelled = { labels?: { singular?: unknown }; label?: unknown; slug: string }

const textLabel = (v: unknown, fallback: string): string => {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object') {
    const first = Object.values(v as Record<string, unknown>).find((x) => typeof x === 'string')
    if (typeof first === 'string') return first
  }
  return fallback
}

const entityLabel = (e: Labelled) => textLabel(e.labels?.singular ?? e.label, e.slug)

/** Named data fields at the top level of a document (rows, collapsibles and unnamed tabs flattened). */
type TopField = { name: string; label: string; isRelation: boolean }

function topFields(fields: Field[]): TopField[] {
  const out: TopField[] = []
  for (const f of fields) {
    if ('name' in f && f.name && f.type !== 'ui') {
      out.push({
        name: f.name,
        label: textLabel('label' in f ? f.label : undefined, f.name),
        isRelation: f.type === 'upload' || f.type === 'relationship',
      })
    } else if (f.type === 'tabs') {
      for (const t of f.tabs) {
        if ('name' in t && t.name) out.push({ name: t.name, label: textLabel(t.label, t.name), isRelation: false })
        else out.push(...topFields(t.fields))
      }
    } else if ('fields' in f && Array.isArray(f.fields)) {
      out.push(...topFields(f.fields))
    }
  }
  return out
}

function changedLabels(fields: Field[], doc: Record<string, unknown>, prev: Record<string, unknown> | undefined): string[] {
  if (!prev) return []
  // Relations come back populated ({ id, … }) on one side and as a bare id on the other: compare ids only.
  const ref = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(ref)
    if (v && typeof v === 'object') {
      const o = v as { id?: unknown; value?: unknown; relationTo?: unknown }
      if ('relationTo' in o) return { relationTo: o.relationTo, value: ref(o.value) }
      if ('id' in o) return o.id
    }
    return v
  }
  const same = (a: unknown, b: unknown, isRelation: boolean) =>
    JSON.stringify((isRelation ? ref(a) : a) ?? null) === JSON.stringify((isRelation ? ref(b) : b) ?? null)
  return topFields(fields)
    .filter((f) => !SKIP_FIELDS.has(f.name) && !same(doc[f.name], prev[f.name], f.isRelation))
    .map((f) => f.label)
}

function docTitle(doc: Record<string, unknown>, useAsTitle?: string): string {
  const keys = [useAsTitle, 'title', 'name', 'email', 'filename', 'alt'].filter(Boolean) as string[]
  for (const k of keys) {
    const v = doc[k]
    if (typeof v === 'string' && v.trim()) return v.trim().slice(0, 200)
  }
  return doc.id !== undefined ? `#${doc.id}` : ''
}

const actorOf = (req: PayloadRequest) => {
  const u = req.user as { id?: number | string; email?: string; name?: string | null } | null
  if (!u?.id) return null
  return { id: u.id, label: u.name ? `${u.name} (${u.email})` : String(u.email ?? u.id) }
}

export type ActivityEntry = {
  action: ActivityAction
  targetSlug: string
  targetLabel: string
  targetId?: string
  title?: string
  changed?: string[]
}

/** Write one activity row (or merge it into a recent identical one). Never throws: logging must not break saving. */
export async function logActivity(req: PayloadRequest, e: ActivityEntry): Promise<void> {
  const actor = actorOf(req)
  if (!actor) return
  try {
    const { payload } = req
    if (MERGEABLE.includes(e.action)) {
      const since = new Date(Date.now() - MERGE_WINDOW_MS).toISOString()
      const recent = await payload.find({
        collection: ACTIVITY_SLUG,
        where: {
          and: [
            { actor: { equals: actor.id } },
            { action: { equals: e.action } },
            { target_slug: { equals: e.targetSlug } },
            { target_id: { equals: e.targetId ?? '' } },
            { updatedAt: { greater_than: since } },
          ],
        },
        sort: '-updatedAt',
        limit: 1,
        depth: 0,
        req,
        overrideAccess: true,
      })
      const row = recent.docs[0] as { id: number; count?: number | null; changed?: string | null } | undefined
      if (row) {
        const merged = new Set([...(row.changed ? row.changed.split(', ') : []), ...(e.changed ?? [])])
        await payload.update({
          collection: ACTIVITY_SLUG,
          id: row.id,
          data: { count: (row.count ?? 1) + 1, changed: [...merged].join(', ').slice(0, 1000), title: e.title },
          depth: 0,
          req,
          overrideAccess: true,
          context: { skipActivity: true },
        })
        return
      }
    }
    await payload.create({
      collection: ACTIVITY_SLUG,
      data: {
        actor: actor.id as number,
        actor_label: actor.label,
        action: e.action,
        target_slug: e.targetSlug,
        target_label: e.targetLabel,
        target_id: e.targetId ?? '',
        title: e.title ?? '',
        changed: (e.changed ?? []).join(', ').slice(0, 1000),
        count: 1,
      },
      depth: 0,
      req,
      overrideAccess: true,
      context: { skipActivity: true },
    })
  } catch (err) {
    req.payload.logger.warn({ err }, 'Log aktiviti gagal ditulis')
  }
}

function actionFor(hasDrafts: boolean, operation: 'create' | 'update', doc: Record<string, unknown>): ActivityAction {
  if (hasDrafts) return doc._status === 'published' ? 'publish' : operation === 'create' ? 'create' : 'draft'
  return operation === 'create' ? 'create' : 'update'
}

/** Add activity hooks to a collection (not to the log itself). */
export function withActivityLog(collection: CollectionConfig): CollectionConfig {
  if (collection.slug === ACTIVITY_SLUG) return collection
  const label = entityLabel(collection as Labelled)
  const hasDrafts = Boolean(collection.versions && typeof collection.versions === 'object' && collection.versions.drafts)

  const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req, context }) => {
    if (context?.skipActivity) return doc
    await logActivity(req, {
      action: actionFor(hasDrafts, operation, doc),
      targetSlug: collection.slug,
      targetLabel: label,
      targetId: String(doc.id),
      title: docTitle(doc, collection.admin?.useAsTitle),
      changed: operation === 'update' ? changedLabels(collection.fields, doc, previousDoc) : [],
    })
    return doc
  }
  const afterDelete: CollectionAfterDeleteHook = async ({ doc, id, req, context }) => {
    if (context?.skipActivity) return doc
    await logActivity(req, {
      action: 'delete',
      targetSlug: collection.slug,
      targetLabel: label,
      targetId: String(id),
      title: docTitle(doc ?? {}, collection.admin?.useAsTitle),
    })
    return doc
  }

  const hooks = { ...collection.hooks }
  hooks.afterChange = [...(hooks.afterChange ?? []), afterChange]
  hooks.afterDelete = [...(hooks.afterDelete ?? []), afterDelete]
  if (collection.auth) {
    hooks.afterLogin = [
      ...(hooks.afterLogin ?? []),
      async ({ req, user }) => {
        // The login request has no req.user yet; log as the user who just signed in.
        const r = { ...req, user: { ...user, collection: collection.slug } } as PayloadRequest
        await logActivity(r, { action: 'login', targetSlug: collection.slug, targetLabel: label, targetId: String(user.id), title: user.email })
        // Housekeeping: drop rows past the retention period.
        try {
          const cutoff = new Date(Date.now() - RETENTION_DAYS * 86400000).toISOString()
          await req.payload.delete({ collection: ACTIVITY_SLUG, where: { createdAt: { less_than: cutoff } }, overrideAccess: true, req, context: { skipActivity: true } })
        } catch {
          /* ignore */
        }
      },
    ]
  }
  return { ...collection, hooks }
}

/** Add activity hooks to a global. */
export function withActivityLogGlobal(global: GlobalConfig): GlobalConfig {
  const label = entityLabel(global as Labelled)
  const hasDrafts = Boolean(global.versions && typeof global.versions === 'object' && global.versions.drafts)
  const afterChange: GlobalAfterChangeHook = async ({ doc, previousDoc, req, context }) => {
    if (context?.skipActivity) return doc
    await logActivity(req, {
      action: actionFor(hasDrafts, 'update', doc),
      targetSlug: global.slug,
      targetLabel: label,
      title: label,
      changed: changedLabels(global.fields, doc, previousDoc),
    })
    return doc
  }
  return { ...global, hooks: { ...global.hooks, afterChange: [...(global.hooks?.afterChange ?? []), afterChange] } }
}
