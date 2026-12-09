import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { globalAccess, globalAdmin, text, textarea } from './shared'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Maklumat pertubuhan & hubungan',
  access: globalAccess,
  admin: globalAdmin(
    GROUP.settings,
    'Maklumat pertubuhan, telefon, e-mel, akaun bank dan media sosial. Dipapar di kaki setiap halaman dan di bahagian "Sumbang" dan "Tentang kami".',
    '/',
  ),
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          // Moved into the "home" system page (blocks home-hero, home-about, home-vision; BUILD-NOTES §14). The tab is
          // hidden and the site no longer reads these fields (only src/seed/blocks/home.ts does).
          // Data kept as a rollback source; hero_title stays required (it is filled, so saving the form still works).
          label: 'Laman utama: hero & tentang',
          description: 'Lama: kini disunting di Halaman › Laman Utama.',
          admin: { condition: () => false },
          fields: [
            text('hero_title', 'Tajuk besar (hero)', { required: true }),
            textarea('hero_text', 'Teks hero'),
            { name: 'hero_image', type: 'upload', relationTo: 'media', label: 'Gambar hero' },
            text('hero_caption', 'Kapsyen gambar hero'),
            text('about_title', 'Tajuk "Tentang"'),
            textarea('about_text', 'Teks "Tentang"', { admin: { description: 'Pisahkan perenggan dengan satu baris kosong.' } }),
            textarea('visi', 'Visi'),
            {
              type: 'collapsible',
              label: 'Petikan Pengerusi',
              fields: [
                textarea('chair_quote', 'Petikan', { admin: { description: 'Tanpa tanda petik; ia ditambah sendiri.' } }),
                {
                  type: 'row',
                  fields: [text('chair_name', 'Nama Pengerusi'), text('chair_role', 'Jawatan')],
                },
                { name: 'chair_photo', type: 'upload', relationTo: 'media', label: 'Foto Pengerusi' },
              ],
            },
          ],
        },
        {
          label: 'Pertubuhan',
          description: 'Dipapar di bahagian "Tentang kami" dan di kaki halaman.',
          fields: [
            text('tagline_en', 'Tagline (English)'),
            {
              type: 'row',
              fields: [text('ros', 'No. pendaftaran ROS'), text('founded', 'Tarikh ditubuhkan', { admin: { description: 'Cth. "14 Mac 2013"' } })],
            },
            text('status_text', 'Status'),
            textarea('address', 'Alamat'),
            text('office', 'Pejabat (ringkas)'),
          ],
        },
        {
          label: 'Telefon & e-mel',
          description: 'Dipapar di kaki setiap halaman dan pada butang WhatsApp.',
          fields: [
            { name: 'email', type: 'email', label: 'E-mel' },
            { type: 'row', fields: [text('phone1_name', 'Nama telefon 1'), text('phone1', 'Telefon 1')] },
            { type: 'row', fields: [text('phone2_name', 'Nama telefon 2'), text('phone2', 'Telefon 2')] },
            text('whatsapp', 'No. WhatsApp untuk resit', {
              admin: { description: 'Nombor sahaja dengan kod negara, cth. 60124758876.' },
            }),
            text('whatsapp_text', 'Mesej WhatsApp lalai', { admin: { description: 'Mesej yang sudah ditaip apabila pengunjung tekan butang WhatsApp.' } }),
          ],
        },
        {
          label: 'Bank & media sosial',
          description: 'Akaun bank dipapar di bahagian Sumbang dan di kaki halaman.',
          fields: [
            text('bank_name', 'Nama bank'),
            text('bank_holder', 'Nama pemegang akaun'),
            text('bank_acc', 'No. akaun', { admin: { description: 'Boleh guna jarak, cth. "5520 3110 4857".' } }),
            text('facebook', 'Pautan Facebook'),
            text('tiktok', 'Pautan TikTok'),
          ],
        },
        {
          label: 'Lain-lain',
          fields: [
            {
              name: 'show_mock_bar',
              type: 'checkbox',
              label: 'Papar jalur "Draf mockup" di atas laman',
              defaultValue: true,
              // Bar removed from the site (client asked, 2026-12-09). Field kept unchanged so the DB schema stays; hidden.
              admin: { hidden: true },
            },
          ],
        },
      ],
    },
  ],
}
