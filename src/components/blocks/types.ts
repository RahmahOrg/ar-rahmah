/* Types shared by every block component (BUILD-NOTES §14). */
import type { ReactNode } from 'react'
import type { Page } from '@/payload-types'
import type { LinkContext } from '@/lib/links'
import type { PageKey } from '../types'

/** One block of pages.layout (union of every block type, from payload-types). */
export type LayoutBlock = NonNullable<Page['layout']>[number]
export type LayoutBlockType = LayoutBlock['blockType']
/** The data of one block type, e.g. BlockOf<'page-head'>. Same as the generated interface (PageHeadBlock…). */
export type BlockOf<T extends LayoutBlockType> = Extract<LayoutBlock, { blockType: T }>

/** What RenderBlocks hands to every block next to its data. */
export type BlockContext = {
  /** Which page is rendering (drives nav-style anchors: "#x" on home, "/#x" elsewhere). 'page' = a normal CMS page. */
  page: PageKey
  /** Public path of the page ("/", "/ajk", "/hubungi"). */
  path: string
  /** The block's anchor id (block.anchor, trimmed) or undefined. Put it on the block's outer element: id={ctx.id}. */
  id?: string
  /** First VISIBLE block of the page (render the h1 there when the block is a page top). */
  first: boolean
  /** Index among the visible blocks. */
  index: number
  /** Draft preview by an Editor/Super Admin (isPreview()). */
  preview: boolean
  /** For resolveHref() on CMS links (buttons). */
  link: LinkContext
  /** The route's search params (e.g. /berita?id=n1), when the route passes them. */
  searchParams?: Record<string, string | string[] | undefined>
}

export type BlockProps<B> = { block: B; ctx: BlockContext }

/** A block component: a (usually async) server component. Return null to render nothing. */
export type BlockComponent<B = any> = (props: BlockProps<B>) => ReactNode | Promise<ReactNode> // eslint-disable-line @typescript-eslint/no-explicit-any

/** slug → component, one map per area (src/components/blocks/<area>/index.tsx). */
export type BlockMap = Record<string, BlockComponent>
