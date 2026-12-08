/* Shared types/helpers for the system-page mappers (BUILD-NOTES §14). A mapper reads today's content (old globals,
 * published copy) and returns the page doc content, so `pnpm migrate:blocks` loses no text. */
import type { Payload, RequiredDataFromCollectionSlug } from 'payload'
import type { Config } from '@/payload-types'

/** pages.layout as accepted by payload.create/update (uploads may be plain ids). */
export type LayoutInput = NonNullable<RequiredDataFromCollectionSlug<'pages'>['layout']>
export type LayoutBlockInput = LayoutInput[number]

/** What a mapper returns for one system page. null = this page is not ported yet (the migration skips it). */
export type SystemPageSeed = {
  layout: LayoutInput
  /** "Penerangan ringkas" (meta description). Use the route's current description so nothing changes. */
  meta_description?: string | null
  /** Footer quote above the footer (home + penaung today). */
  footer_quote?: string | null
  footer_quote_cite?: string | null
}

export type SystemPageMapper = (payload: Payload) => Promise<SystemPageSeed | null>

/** Published content of an old global, depth 0 (uploads come back as ids, ready to copy into block fields). */
export async function readOldGlobal<S extends keyof Config['globals']>(payload: Payload, slug: S): Promise<Config['globals'][S]> {
  return (await payload.findGlobal({ slug, depth: 0, draft: false, overrideAccess: true })) as Config['globals'][S]
}

/** Upload field value → id (number) or null, whatever depth it was read at. */
export const mediaId = (v: unknown): number | null =>
  typeof v === 'number' ? v : v && typeof v === 'object' && 'id' in v ? (v as { id: number }).id : null

/** Array rows without their old ids (Payload makes new ones). */
export function stripIds<T extends { id?: unknown }>(rows: T[] | null | undefined): Omit<T, 'id'>[] {
  return (rows ?? []).map(({ id: _id, ...rest }) => rest)
}
