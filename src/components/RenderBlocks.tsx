import { getSettings, isPreview } from '@/lib/content'
import type { LinkContext } from '@/lib/links'
import { BLOCK_COMPONENTS } from './blocks'
import type { BlockContext, LayoutBlock } from './blocks/types'
import type { PageKey } from './types'

export type { LayoutBlock } from './blocks/types'

/** Blocks that will render: "Sorok blok ini" (hidden) ones are dropped. */
export const visibleBlocks = (blocks: LayoutBlock[] | null | undefined): LayoutBlock[] =>
  (blocks ?? []).filter((b) => !(b as { hidden?: boolean | null }).hidden)

/**
 * Render pages.layout (BUILD-NOTES §14). Hidden blocks are skipped; each visible block gets a BlockContext with its
 * anchor id (`ctx.id`, put on the block's outer element), whether it is the first visible block (`ctx.first`: render the
 * page h1 there), the page key/path and the link context. Blocks fetch their own list data via src/lib/content.ts.
 * Unknown block types (e.g. a block whose component is not written yet) render nothing.
 */
export async function RenderBlocks({
  blocks,
  page = 'page',
  path = '/',
  searchParams,
}: {
  blocks: LayoutBlock[] | null | undefined
  page?: PageKey
  path?: string
  searchParams?: BlockContext['searchParams']
}) {
  const [s, preview] = await Promise.all([getSettings(), isPreview()])
  const link: LinkContext = { current: page, facebook: s.facebook, tiktok: s.tiktok, preview }
  const list = visibleBlocks(blocks)
  return (
    <>
      {list.map((b, i) => {
        const Component = BLOCK_COMPONENTS[b.blockType]
        if (!Component) return null
        const anchor = ((b as { anchor?: string | null }).anchor || '').trim()
        const ctx: BlockContext = { page, path, id: anchor || undefined, first: i === 0, index: i, preview, link, searchParams }
        return <Component key={b.id ?? `${b.blockType}-${i}`} block={b} ctx={ctx} />
      })}
    </>
  )
}
