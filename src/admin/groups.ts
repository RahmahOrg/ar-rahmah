/**
 * Admin nav groups (BUILD-NOTES §9). Since the page builder (§14) every page of the website is edited under "Halaman";
 * list data the pages show (Islamic Centre, perbelanjaan, laporan, kategori penaung, AJK) sits under "Senarai data".
 * Group order in the nav follows the first collection that uses each group (see payload.config.ts).
 */
export const GROUP = {
  pages: 'Halaman',
  news: 'Berita',
  campaigns: 'Kempen',
  enquiries: 'Pertanyaan',
  data: 'Senarai data',
  settings: 'Tetapan',
  /** Old content globals, hidden from the nav (admin.hidden) and kept only as the migration source / rollback (§14.5). */
  legacy: 'Lama',
} as const
