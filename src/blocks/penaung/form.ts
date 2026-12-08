import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * The Penaung interest form (#daftar): intro + contact list on the left, the form on the right.
 * Submissions go to "Pertanyaan Penaung" (enquiries). Rendered by components/blocks/penaung/Form.tsx.
 *
 * CONTRACT (BUILD-NOTES §14.6): slug "penaung-form" and field "undecided_option" are read by createEnquiry()
 * (src/lib/content.ts) to accept the "belum pasti" choice. Do not rename them.
 */
export const PenaungFormBlock: Block = defineBlock(
  {
    slug: 'penaung-form',
    interfaceName: 'PenaungFormBlock',
    labels: { singular: 'Borang minat Penaung', plural: 'Borang minat Penaung' },
    admin: { group: BLOCK_GROUP.penaung },
    fields: [
      about('Borang "Nyatakan minat". Kategori dalam borang diambil dari "Kategori Penaung"; telefon dan e-mel dari Tetapan. Borang yang dihantar masuk ke "Pertanyaan Penaung".'),
      heading('Tajuk', { required: true }),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan' },
      {
        type: 'row',
        fields: [
          { name: 'contact_role', type: 'text', label: 'Jawatan orang dihubungi', admin: { width: '50%' } },
          { name: 'contact_name', type: 'text', label: 'Nama orang dihubungi', admin: { width: '50%' } },
        ],
      },
      { name: 'note', type: 'textarea', label: 'Nota kecil bawah maklumat hubungan' },
      {
        type: 'collapsible',
        label: 'Teks dalam borang',
        admin: { initCollapsed: true },
        fields: [
          {
            name: 'pdpa_text',
            type: 'textarea',
            label: 'Ayat persetujuan PDPA',
            admin: { description: 'Teks di sebelah kotak tanda persetujuan (Akta Perlindungan Data Peribadi 2010).' },
          },
          {
            name: 'undecided_option',
            type: 'text',
            label: 'Pilihan "belum pasti"',
            admin: { description: 'Pilihan terakhir dalam senarai kategori borang. Jika kosong: "Belum pasti, mahu taklimat dahulu".' },
          },
          {
            name: 'done_text',
            type: 'textarea',
            label: 'Mesej selepas hantar',
            admin: { description: 'Dipaparkan selepas "Terima kasih, <nama>."' },
          },
        ],
      },
    ],
  },
  { anchor: 'daftar' },
)
