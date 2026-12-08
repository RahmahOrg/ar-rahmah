/* Placeholder titles for new drafts (see new-draft.ts). Pure, shared with the admin client. */
export const PLACEHOLDER_TITLE = {
  news: 'Berita baharu',
  campaigns: 'Kempen baharu',
  pages: 'Halaman baharu',
} as const

export const PLACEHOLDER_TITLES: readonly string[] = Object.values(PLACEHOLDER_TITLE)
