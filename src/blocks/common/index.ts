/* Common page-builder blocks (area "common"): the generic blocks any page can use. Rendered by
 * src/components/blocks/common/index.tsx. Every block reuses the public site's existing classes; see BUILD-NOTES §12 and §14. */
import type { Block } from 'payload'
import { YOUTUBE_INVALID, youtubeId } from '../../lib/youtube'
import { htmlField } from '../../fields/html'
import { about, BLOCK_GROUP, buttons, defineBlock, heading } from '../shared'

export const HeroBlock: Block = defineBlock({
  slug: 'hero',
  labels: { singular: 'Hero (tajuk + gambar)', plural: 'Hero' },
  admin: { group: BLOCK_GROUP.basic },
  fields: [
    about('Bahagian paling atas halaman: tajuk besar, teks pendek, gambar dan sehingga 2 butang. Tanpa gambar, ia menjadi jalur biru.'),
    heading('Tajuk besar', { required: true }),
    { name: 'text', type: 'textarea', label: 'Teks pendek' },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Gambar', admin: { description: 'Pilihan. Gambar mendatar dipapar di sebelah kanan (di telefon, di atas).' } },
    buttons(2),
  ],
}, { pageTop: true })

/** Navy title band at the top of a page (h1 + intro + optional button). Used by /ajk and /ketelusan. */
export const PageHeadBlock: Block = defineBlock(
  {
    slug: 'page-head',
    interfaceName: 'PageHeadBlock',
    labels: { singular: 'Tajuk halaman (jalur biru)', plural: 'Tajuk halaman' },
    admin: { group: BLOCK_GROUP.basic },
    fields: [
      about('Jalur biru di atas halaman: tajuk besar, teks pengenalan dan satu butang pilihan.'),
      heading('Tajuk besar', { required: true }),
      { name: 'lead', type: 'textarea', label: 'Teks pengenalan (pilihan)' },
      buttons(1, 'Butang (pilihan)', 'line'),
    ],
  },
  { pageTop: true },
)

export const TextBlock: Block = defineBlock({
  slug: 'text',
  labels: { singular: 'Teks', plural: 'Teks' },
  admin: { group: BLOCK_GROUP.basic },
  fields: [
    about('Perenggan teks biasa dengan tajuk kecil, senarai dan pautan. Lebar selesa untuk dibaca.'),
    heading('Tajuk bahagian (pilihan)'),
    { name: 'body', type: 'richText', label: 'Teks', required: true },
  ],
})

export const ImageTextBlock: Block = defineBlock({
  slug: 'imageText',
  labels: { singular: 'Gambar + teks', plural: 'Gambar + teks' },
  admin: { group: BLOCK_GROUP.basic },
  fields: [
    about('Satu gambar besar di sebelah teks. Pilih gambar di kiri atau kanan.'),
    {
      type: 'row',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Gambar', required: true, admin: { width: '50%' } },
        {
          name: 'image_side',
          type: 'radio',
          label: 'Gambar di sebelah',
          defaultValue: 'left',
          options: [
            { label: 'Kiri', value: 'left' },
            { label: 'Kanan', value: 'right' },
          ],
          admin: { width: '50%', layout: 'horizontal' },
        },
      ],
    },
    heading('Tajuk', { required: true }),
    { name: 'body', type: 'richText', label: 'Teks' },
    buttons(1),
  ],
})

export const GalleryBlock: Block = defineBlock({
  slug: 'gallery',
  labels: { singular: 'Galeri', plural: 'Galeri' },
  admin: { group: BLOCK_GROUP.media },
  fields: [
    about('Grid gambar dengan kapsyen pilihan.'),
    heading('Tajuk bahagian (pilihan)'),
    {
      name: 'images',
      type: 'array',
      label: 'Gambar',
      labels: { singular: 'Gambar', plural: 'Gambar' },
      minRows: 1,
      maxRows: 24,
      admin: { description: 'Grid gambar, 3 sebaris di komputer dan 2 di telefon.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Gambar', required: true },
        { name: 'caption', type: 'text', label: 'Kapsyen (pilihan)' },
      ],
    },
  ],
})

export const StatsBlock: Block = defineBlock({
  slug: 'stats',
  labels: { singular: 'Nombor besar', plural: 'Nombor besar' },
  admin: { group: BLOCK_GROUP.basic },
  fields: [
    about('Nombor besar (cth. 160 pelajar) yang dikira naik apabila pengunjung sampai ke bahagian ini.'),
    heading('Tajuk bahagian (pilihan)'),
    {
      name: 'items',
      type: 'array',
      label: 'Nombor',
      labels: { singular: 'Nombor', plural: 'Nombor' },
      minRows: 1,
      maxRows: 4,
      admin: {
        description: 'Sehingga 4 nombor besar yang dikira naik apabila dilihat. Nombor boleh ada "+" atau "%", cth. "30+".',
        components: { RowLabel: '/admin/components/RowLabel#LabelValueRowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', label: 'Nombor', required: true, admin: { width: '30%', placeholder: '160' } },
            { name: 'caption', type: 'text', label: 'Kapsyen', required: true, admin: { width: '70%', placeholder: 'Pelajar aktif' } },
          ],
        },
      ],
    },
    { name: 'note', type: 'text', label: 'Nota kecil (pilihan)', admin: { description: 'Cth. "Sehingga Mei 2026."' } },
  ],
})

export const CtaBlock: Block = defineBlock({
  slug: 'cta',
  labels: { singular: 'Butang ajakan (jalur biru)', plural: 'Butang ajakan' },
  admin: { group: BLOCK_GROUP.basic },
  fields: [
    about('Jalur biru dengan tajuk, ayat pendek dan butang emas, cth. ajakan menyumbang.'),
    heading('Tajuk', { required: true }),
    { name: 'text', type: 'textarea', label: 'Teks' },
    buttons(2, 'Butang (yang pertama berwarna emas)'),
  ],
})

export const FaqBlock: Block = defineBlock({
  slug: 'faq',
  labels: { singular: 'Soalan lazim', plural: 'Soalan lazim' },
  admin: { group: BLOCK_GROUP.basic },
  fields: [
    about('Soalan dan jawapan yang boleh dibuka satu per satu.'),
    heading('Tajuk', { defaultValue: 'Soalan lazim' }),
    { name: 'text', type: 'textarea', label: 'Teks pengenalan (pilihan)' },
    {
      name: 'items',
      type: 'array',
      label: 'Soalan',
      labels: { singular: 'Soalan', plural: 'Soalan' },
      minRows: 1,
      admin: {
        description: 'Setiap soalan boleh dibuka untuk melihat jawapan. Satu dibuka pada satu masa.',
        components: { RowLabel: '/admin/components/RowLabel#QuestionRowLabel' },
      },
      fields: [
        { name: 'question', type: 'text', label: 'Soalan', required: true },
        { name: 'answer', type: 'textarea', label: 'Jawapan', required: true },
      ],
    },
  ],
})

export const LatestNewsBlock: Block = defineBlock({
  slug: 'latestNews',
  labels: { singular: 'Berita terkini', plural: 'Berita terkini' },
  admin: { group: BLOCK_GROUP.data },
  fields: [
    about('Kad berita terbaru yang diterbitkan. Dikemas kini sendiri bila berita baharu diterbitkan.'),
    heading('Tajuk', { defaultValue: 'Berita terkini' }),
    {
      name: 'count',
      type: 'number',
      label: 'Bilangan berita',
      defaultValue: 3,
      min: 1,
      max: 9,
      admin: { description: 'Berita terbaru yang diterbitkan, dikemas kini sendiri.' },
    },
  ],
})

export const VideoBlock: Block = defineBlock({
  slug: 'video',
  labels: { singular: 'Video YouTube', plural: 'Video YouTube' },
  admin: { group: BLOCK_GROUP.media },
  fields: [
    about('Video YouTube 16:9 dalam mod privasi. Tampal pautan video sahaja.'),
    heading('Tajuk bahagian (pilihan)'),
    {
      name: 'url',
      type: 'text',
      label: 'Pautan YouTube',
      required: true,
      admin: { description: 'Salin dari butang Kongsi di YouTube. Video dimainkan dalam mod privasi (youtube-nocookie).', placeholder: 'https://youtu.be/…' },
      validate: (v: unknown) => (!v ? 'Medan ini wajib diisi.' : youtubeId(String(v)) ? true : YOUTUBE_INVALID),
    },
    { name: 'caption', type: 'text', label: 'Kapsyen (pilihan)' },
  ],
})

export const CampaignsBlock: Block = defineBlock({
  slug: 'campaignCards',
  labels: { singular: 'Kad kempen', plural: 'Kad kempen' },
  admin: { group: BLOCK_GROUP.data },
  fields: [
    about('Kad kempen: sama ada senarai kempen aktif, atau satu kempen yang dipilih.'),
    heading('Tajuk (pilihan)', { defaultValue: 'Kempen semasa' }),
    {
      name: 'mode',
      type: 'radio',
      label: 'Papar',
      defaultValue: 'active',
      options: [
        { label: 'Senarai kempen aktif (sehingga 3)', value: 'active' },
        { label: 'Satu kempen pilihan', value: 'one' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'campaign',
      type: 'relationship',
      relationTo: 'campaigns',
      label: 'Kempen',
      admin: { condition: (_: unknown, s: Record<string, unknown> | undefined) => s?.mode === 'one' },
    },
  ],
})

/** Pasted HTML + CSS for one section (BUILD-NOTES §19). Cleaned on save; rendered in a Shadow DOM so its CSS stays inside. */
export const HtmlBlock: Block = defineBlock({
  slug: 'html',
  labels: { singular: 'HTML sendiri', plural: 'HTML sendiri' },
  admin: { group: BLOCK_GROUP.basic },
  fields: [
    about('Tampal HTML dan CSS anda sendiri untuk satu bahagian halaman, cth. reka bentuk dari pereka atau kod sematan YouTube. Skrip dibuang sendiri.'),
    htmlField('html', 'HTML', { required: true }),
    {
      name: 'html_width',
      type: 'radio',
      label: 'Lebar',
      defaultValue: 'container',
      options: [
        { label: 'Lebar biasa (ikut kandungan lain)', value: 'container' },
        { label: 'Lebar penuh (tepi ke tepi)', value: 'full' },
      ],
    },
  ],
})

/** Area "common", in block-picker order. */
export const COMMON_BLOCKS: Block[] = [
  HeroBlock,
  PageHeadBlock,
  TextBlock,
  ImageTextBlock,
  GalleryBlock,
  StatsBlock,
  CtaBlock,
  FaqBlock,
  LatestNewsBlock,
  VideoBlock,
  CampaignsBlock,
  HtmlBlock,
]
