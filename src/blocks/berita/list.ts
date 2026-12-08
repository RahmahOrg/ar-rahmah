import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * /berita: navy title band + every published news card (from the "Berita" collection, newest first),
 * plus the empty #article box where "Berita tidak dijumpai" shows for an old berita.html?id=… link that matched nothing.
 * Markup = the old /berita route (div#news-list-wrap, section.article-wrap > article#article). Rendered by
 * src/components/blocks/berita/NewsListPage.tsx.
 */
export const BeritaListBlock: Block = defineBlock(
  {
    slug: 'berita-list',
    interfaceName: 'BeritaListBlock',
    labels: { singular: 'Senarai semua berita', plural: 'Senarai semua berita' },
    admin: { group: BLOCK_GROUP.berita },
    fields: [
      about('Tajuk besar halaman Berita dan semua berita yang diterbitkan (terbaru dahulu). Berita ditulis di menu "Berita"; di sini hanya tajuk.'),
      heading('Tajuk besar', { required: true, defaultValue: 'Dari lapangan' }),
    ],
  },
  // No default anchor: #news-list-wrap is fixed in the markup; an anchor (if set) goes on the list section.
  { pageTop: true },
)
