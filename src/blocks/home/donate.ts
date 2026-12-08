import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * Home #sumbang: heading, lead, the ways to give (open/close one at a time), small print, then the bank account box
 * (bank, holder, account no., copy + WhatsApp receipt buttons; values from Tetapan) and the "for companies" box.
 * Rendered by src/components/blocks/home/Donate.tsx. Content came from the donation global.
 */
export const HomeDonateBlock: Block = defineBlock(
  {
    slug: 'home-donate',
    interfaceName: 'HomeDonateBlock',
    labels: { singular: 'Cara menyumbang', plural: 'Cara menyumbang' },
    admin: { group: BLOCK_GROUP.home },
    fields: [
      about(
        'Cara menyumbang dan kotak akaun bank. Nama bank, no. akaun dan no. WhatsApp disunting di Tetapan › Maklumat pertubuhan & hubungan.',
      ),
      heading('Tajuk'),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan' },
      {
        name: 'ways',
        type: 'array',
        label: 'Cara menyumbang',
        labels: { singular: 'Cara', plural: 'Cara menyumbang' },
        admin: {
          description: 'Pengunjung boleh buka satu per satu. Yang pertama terbuka dahulu.',
          components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' },
        },
        fields: [
          { name: 'title', type: 'text', label: 'Tajuk', required: true },
          { name: 'text', type: 'textarea', label: 'Teks' },
          {
            name: 'tax_note',
            type: 'text',
            label: 'Nota cukai (condong)',
            admin: { description: 'Dipapar selepas teks, cth. "pelepasan cukai 100%".' },
          },
        ],
      },
      { name: 'fine_print', type: 'textarea', label: 'Nota kecil' },
      {
        type: 'collapsible',
        label: 'Kotak akaun bank',
        admin: { initCollapsed: true },
        fields: [{ name: 'account_note', type: 'textarea', label: 'Nota bawah akaun bank' }],
      },
      {
        type: 'collapsible',
        label: 'Kotak syarikat & institusi',
        admin: { initCollapsed: true },
        fields: [
          { name: 'partner_title', type: 'text', label: 'Tajuk' },
          { name: 'partner_text', type: 'textarea', label: 'Teks' },
        ],
      },
    ],
  },
  { anchor: 'sumbang' },
)
