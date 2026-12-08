/* Shared helpers for page-builder blocks (BUILD-NOTES §14). Config side only (no React). */
import type { Block, Field } from 'payload'
import { linkFields } from '../fields/link'

/** Block picker groups (admin.group). Simple Malay, one per area. */
export const BLOCK_GROUP = {
  basic: 'Asas',
  media: 'Gambar & video',
  home: 'Laman utama',
  penaung: 'Penaung Dakwah',
  ketelusan: 'Ketelusan',
  ajk: 'AJK & Penasihat',
  berita: 'Berita',
  data: 'Senarai data',
} as const

/** One-line Malay description at the top of a block (a ui field; stores nothing). */
export const about = (text: string): Field => ({
  name: 'about',
  type: 'ui',
  admin: { components: { Field: { path: '/admin/components/AdminNote#AdminNote', clientProps: { text } } } },
})

export const heading = (label = 'Tajuk', extra: Record<string, unknown> = {}): Field =>
  ({ name: 'heading', type: 'text', label, ...extra }) as Field

/** One button: label + link + style. */
export const buttonFields = (defaultStyle: 'gold' | 'line' = 'gold'): Field[] => [
  {
    type: 'row',
    fields: [
      { name: 'label', type: 'text', label: 'Teks butang', required: true, admin: { width: '50%' } },
      {
        name: 'style',
        type: 'select',
        label: 'Gaya',
        defaultValue: defaultStyle,
        options: [
          { label: 'Emas (tindakan utama)', value: 'gold' },
          { label: 'Garis (tindakan kedua)', value: 'line' },
        ],
        admin: { width: '50%' },
      },
    ],
  },
  ...linkFields(),
]

export const buttons = (max: number, label = 'Butang', defaultStyle: 'gold' | 'line' = 'gold'): Field => ({
  name: 'buttons',
  type: 'array',
  label,
  labels: { singular: 'Butang', plural: label },
  maxRows: max,
  admin: { components: { RowLabel: '/admin/components/RowLabel#LabelRowLabel' } },
  fields: buttonFields(defaultStyle),
})

const ANCHOR_RE = /^[a-z0-9][a-z0-9_-]*$/

/**
 * Fields every block has (added by defineBlock, do not add by hand):
 * - `hidden` "Sorok blok ini": hidden blocks are not rendered (RenderBlocks skips them).
 * - `anchor` "ID anchor": the id of the block's outer element, for links like /#sumbang or /ketelusan#laporan.
 */
export const blockCommonFields = (defaultAnchor?: string): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'hidden',
        type: 'checkbox',
        label: 'Sorok blok ini',
        defaultValue: false,
        admin: {
          width: '40%',
          description: 'Blok kekal di sini tetapi tidak dipapar di laman. Pautan menu ke ID anchor blok ini (cth. /#program) tidak akan berfungsi selagi ia disorok.',
        },
      },
      {
        name: 'anchor',
        type: 'text',
        label: 'ID anchor (pilihan)',
        ...(defaultAnchor ? { defaultValue: defaultAnchor } : {}),
        admin: {
          width: '60%',
          description: 'Untuk pautan terus ke bahagian ini, cth. "sumbang" untuk /#sumbang. Jangan ubah jika tidak pasti.',
        },
        validate: (v: unknown) =>
          v === null || v === undefined || v === '' || ANCHOR_RE.test(String(v)) ? true : 'Guna huruf kecil, nombor, "-" atau "_" sahaja, cth. sumbang.',
      },
    ],
  },
]

type DefineOptions = {
  /** Default ID anchor for NEW blocks of this type (the migration writes today's ids explicitly). */
  anchor?: string
  /** The block is a page top (hero / title band): the [slug] route then skips its plain title band. */
  pageTop?: boolean
}

/**
 * Build a page-builder block with the common fields (hidden + anchor), no block name, and a row label that shows the
 * block's type and its heading (admin/components/BlockRowLabel.tsx). Every block in src/blocks/** goes through this.
 * The `about` note (if it is the first field) stays on top; the common fields come right after it.
 */
export function defineBlock(block: Block, opts: DefineOptions = {}): Block {
  const [first, ...rest] = block.fields
  const hasAbout = first && 'name' in first && first.name === 'about'
  const label = typeof block.labels?.singular === 'string' ? block.labels.singular : block.slug
  return {
    ...block,
    admin: {
      disableBlockName: true,
      // Picture of the block on the live site, shown in the "Tambah Blok" picker (public/assets/blocks/<slug>.webp,
      // made by scripts/block-thumbs.cjs; BUILD-NOTES §14.3).
      images: { thumbnail: { url: `/assets/blocks/${block.slug}.webp`, alt: `Contoh: ${label}` } },
      ...block.admin,
      components: { Label: { path: '/admin/components/BlockRowLabel#BlockRowLabel', clientProps: { label } }, ...block.admin?.components },
    },
    custom: { ...block.custom, pageTop: Boolean(opts.pageTop) },
    fields: hasAbout ? [first, ...blockCommonFields(opts.anchor), ...rest] : [...blockCommonFields(opts.anchor), ...block.fields],
  }
}
