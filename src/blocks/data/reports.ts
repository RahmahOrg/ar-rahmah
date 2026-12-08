import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Public PDF reports from "Laporan" (reports collection, admin drag order), as on /ketelusan #laporan.
 * section.section > .head (h2 + lead) > ReportList (ul.rep-list#reports) > p.caption.
 * The footer link "Laporan" goes to /ketelusan#laporan: keep the anchor "laporan" there.
 * Rendered by src/components/blocks/data/Reports.tsx.
 */
export const ReportsBlock: Block = defineBlock(
  {
    slug: 'data-reports',
    interfaceName: 'DataReportsBlock',
    labels: { singular: 'Senarai laporan PDF', plural: 'Senarai laporan PDF' },
    admin: { group: BLOCK_GROUP.data },
    fields: [
      about('Laporan PDF diambil dari Senarai data › Laporan (hanya yang umum). Di sini hanya tajuk dan teks di sekelilingnya.'),
      heading('Tajuk', { required: true, defaultValue: () => 'Laporan untuk dimuat turun' }),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan (pilihan)' },
      {
        name: 'caption',
        type: 'text',
        label: 'Teks kecil di bawah senarai (pilihan)',
        admin: { description: 'Cth. "Dikemas kini setiap 3 bulan."' },
      },
    ],
  },
  { anchor: 'laporan' },
)
