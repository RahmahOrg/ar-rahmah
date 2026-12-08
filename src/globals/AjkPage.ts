import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, text, textarea } from './shared'

export const AjkPage: GlobalConfig = {
  slug: 'ajk-page',
  label: 'Halaman AJK',
  access: globalAccess,
  // Content moved into the "ajk" system page (pages collection, BUILD-NOTES §14). Hidden from the admin and no longer
  // read by the site (only by the /ajk fallback until the migration ran, and by src/seed/blocks/ajk.ts).
  // The table is kept as a rollback source: do not drop it.
  admin: {
    ...globalAdmin(GROUP.legacy, 'Lama: kandungan ini kini disunting di Halaman › AJK & Penasihat.', '/ajk'),
    hidden: true,
  },
  fields: [
    text('title', 'Tajuk halaman'),
    textarea('lead', 'Teks pengenalan'),
    text('ajk_title', 'Tajuk bahagian AJK'),
    text('penasihat_title', 'Tajuk bahagian penasihat'),
  ],
}
