import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, text, textarea, textList, titleTextList } from './shared'

export const PenaungPage: GlobalConfig = {
  slug: 'penaung-page',
  label: 'Halaman Penaung',
  access: globalAccess,
  // Content moved into the "penaung" system page (pages collection, BUILD-NOTES §14). Hidden from the admin and no longer
  // read by the site (only by src/seed/blocks/penaung.ts, the migration mapper). The tables are kept as a rollback
  // source: do not drop them or their fields.
  admin: {
    ...globalAdmin(GROUP.legacy, 'Lama: kandungan ini kini disunting di Halaman › Penaung Dakwah.', '/penaung'),
    hidden: true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Atas halaman',
          description: 'Bahagian atas halaman Penaung: tajuk besar, foto dan penerangan kerjasama.',
          fields: [
            text('hero_title', 'Tajuk hero'),
            textarea('hero_lead', 'Teks hero'),
            { name: 'hero_photo', type: 'upload', relationTo: 'media', label: 'Foto hero' },
            text('partnership_title', 'Tajuk kerjasama'),
            textList('partnership_paragraphs', 'Perenggan kerjasama', 'Perenggan'),
            text('problems_title', 'Tajuk "Ramai yang mahu membantu"'),
            textList('problems', 'Senarai masalah', 'Masalah'),
            textarea('problems_closer', 'Ayat penutup'),
          ],
        },
        {
          label: 'Peranan & manfaat',
          description: 'Peranan penaung, tajuk kategori dan senarai manfaat.',
          fields: [
            text('roles_title', 'Tajuk peranan'),
            titleTextList('roles', 'Peranan', 'Peranan'),
            text('tiers_title', 'Tajuk kategori'),
            textarea('tiers_lead', 'Teks kategori'),
            textarea('quote', 'Petikan bawah kategori', { admin: { description: 'Tulis lengkap dengan tanda petik dan sumber.' } }),
            text('benefits_title', 'Tajuk manfaat'),
            titleTextList('benefits', 'Manfaat', 'Manfaat'),
          ],
        },
        {
          label: 'Borang & petikan',
          description: 'Borang minat di bawah halaman dan petikan penutup.',
          fields: [
            text('form_title', 'Tajuk borang'),
            textarea('form_lead', 'Teks borang'),
            text('contact_role', 'Jawatan orang dihubungi'),
            text('contact_name', 'Nama orang dihubungi'),
            textarea('form_note', 'Nota bawah maklumat hubungan'),
            textarea('pdpa_text', 'Ayat persetujuan PDPA dalam borang', {
              admin: { description: 'Teks di sebelah kotak tanda persetujuan (Akta Perlindungan Data Peribadi 2010).' },
            }),
            text('undecided_option', 'Pilihan "belum pasti" dalam borang', {
              admin: { description: 'Pilihan terakhir dalam senarai kategori borang.' },
            }),
            textarea('done_text', 'Mesej selepas hantar', {
              admin: { description: 'Dipaparkan selepas "Terima kasih, <nama>."' },
            }),
            textarea('footer_quote', 'Petikan penutup', { admin: { description: 'Tanpa tanda petik; ia ditambah sendiri.' } }),
            text('footer_quote_cite', 'Sumber petikan'),
          ],
        },
      ],
    },
  ],
}
