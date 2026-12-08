import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Home vision band: the big vision statement + its small caption, then "Model pembangunan" (title, text, numbered steps).
 * section.band-ink.section[aria-labelledby=visi-cap]. Rendered by src/components/blocks/home/Vision.tsx.
 * Content came from site-settings.visi and the home-page global (visi_caption, model_*).
 */
export const HomeVisionBlock: Block = defineBlock({
  slug: 'home-vision',
  interfaceName: 'HomeVisionBlock',
  labels: { singular: 'Visi & model pembangunan', plural: 'Visi & model pembangunan' },
  admin: { group: BLOCK_GROUP.home },
  fields: [
    about('Jalur biru dengan ayat visi yang besar, kemudian langkah-langkah "Model pembangunan".'),
    { name: 'statement', type: 'textarea', label: 'Ayat visi' },
    heading('Kapsyen visi', { admin: { description: 'Label kecil di bawah ayat visi, cth. "Visi 20 tahun Ar Rahmah Malaysia".' } }),
    {
      type: 'collapsible',
      label: 'Model pembangunan',
      admin: { initCollapsed: true },
      fields: [
        { name: 'model_title', type: 'text', label: 'Tajuk' },
        { name: 'model_text', type: 'textarea', label: 'Teks' },
        {
          name: 'model_steps',
          type: 'array',
          label: 'Langkah',
          labels: { singular: 'Langkah', plural: 'Langkah' },
          admin: { description: 'Dipapar mengikut nombor, dari atas ke bawah.', components: { RowLabel: '/admin/components/RowLabel#TextRowLabel' } },
          fields: [{ name: 'text', type: 'text', label: 'Teks', required: true }],
        },
      ],
    },
  ],
})
