/** Which public page is rendering. Drives nav anchors (home uses "#x", others "/#x") and aria-current. */
export type PageKey = 'home' | 'penaung' | 'ketelusan' | 'ajk' | 'berita' | 'kempen' | 'page' | 'other'

/** Footer quote block (home + penaung only). Text WITHOUT outer curly quotes; the component adds “ ”. */
export type FooterQuote = { text?: string | null; cite?: string | null }

/** Anchor on the home page: bare "#id" when already on home, "/#id" elsewhere. */
export const homeAnchor = (current: PageKey, id: string) => (current === 'home' ? `#${id}` : `/#${id}`)
