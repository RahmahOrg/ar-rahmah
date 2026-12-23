import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Page } from '@/payload-types'
import { getSystemPage } from '@/lib/content'
import { SYSTEM_PAGES, type SystemKey } from '@/lib/system-pages'
import { HtmlEmbed } from './HtmlEmbed'
import { PageShell } from './PageShell'
import { RenderBlocks } from './RenderBlocks'
import type { BlockContext, LayoutBlock } from './blocks/types'

/** The page's own HTML when Kandungan › "Bina halaman dengan" is "HTML penuh" (BUILD-NOTES §19), else null. */
export const htmlPage = (p: Pick<Page, 'content_mode' | 'page_html'>): string | null =>
  p.content_mode === 'html' && p.page_html?.trim() ? p.page_html : null

/** Footer quote of a page doc (pages.footer_quote / footer_quote_cite), or null. */
export const pageFooterQuote = (p: Pick<Page, 'footer_quote' | 'footer_quote_cite'>) =>
  p.footer_quote ? { text: p.footer_quote, cite: p.footer_quote_cite } : null

/**
 * A system page (/, /penaung, /ketelusan, /ajk, /berita) rendered from its page doc: PageShell (with the doc's footer
 * quote) + its blocks. The route loads the doc with getSystemPage(); see missingSystemPage() when it is missing.
 * `giveHref`: the phone give-bar "Sumbang" target (PageShell default otherwise).
 */
export function SystemPageView({
  doc,
  searchParams,
  giveHref,
}: {
  doc: Page & { system_key: SystemKey }
  searchParams?: BlockContext['searchParams']
  giveHref?: string
}) {
  const key = doc.system_key
  return (
    <PageShell current={key} footerQuote={pageFooterQuote(doc)} giveHref={giveHref}>
      {htmlPage(doc) ? (
        <HtmlEmbed html={htmlPage(doc)!} className="pb-html-page" />
      ) : (
        <RenderBlocks blocks={doc.layout as LayoutBlock[]} page={key} path={SYSTEM_PAGES[key].path} searchParams={searchParams} />
      )}
    </PageShell>
  )
}

/**
 * Metadata of a system page: the route's fixed title/description, with the description replaced by the page doc's
 * "Penerangan ringkas" (meta_description) when it is filled in.
 */
export async function systemPageMetadata(key: SystemKey, base: Metadata): Promise<Metadata> {
  const doc = await getSystemPage(key)
  const description = doc?.meta_description?.trim()
  if (!description) return base
  return {
    ...base,
    description,
    ...(base.openGraph ? { openGraph: { ...base.openGraph, description } } : {}),
  }
}

/** Narrow a page doc to a system page of the given key (for SystemPageView). */
export const asSystemPage = (doc: Page | null, key: SystemKey) =>
  doc && doc.system_key === key ? (doc as Page & { system_key: SystemKey }) : null

/**
 * The system page doc is missing (fresh DB before `pnpm seed`, or `pnpm migrate:blocks` not run yet; system pages
 * cannot be deleted from the admin). The old fallback pages were removed after the migration (BUILD-NOTES §14.2),
 * so log a hint and answer 404.
 */
export function missingSystemPage(key: SystemKey): never {
  console.error(`[pages] system page "${key}" not found. Run \`pnpm migrate:blocks\` (or \`pnpm seed\` on a fresh DB).`)
  notFound()
}
