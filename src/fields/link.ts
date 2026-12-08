import type { Field } from 'payload'

/** Link types shared by the menu (Navigation global) and the page-builder buttons. */
export const LINK_TYPES = [
  { label: 'Halaman (dibina di CMS)', value: 'page' },
  { label: 'Senarai Kempen (/kempen)', value: 'kempen' },
  { label: 'Satu kempen', value: 'campaign' },
  { label: 'Berita (/berita)', value: 'berita' },
  { label: 'Pautan lain (URL)', value: 'custom' },
  { label: 'Facebook (pautan di Tetapan)', value: 'facebook' },
  { label: 'TikTok (pautan di Tetapan)', value: 'tiktok' },
] as const

export type LinkType = (typeof LINK_TYPES)[number]['value']

const isType = (t: LinkType) => (_: unknown, sibling: Record<string, unknown> | undefined) => sibling?.link_type === t

/**
 * Fields of one link: link_type + page | campaign | url (only the one that matches the type is shown).
 * `withAnchor` adds home_anchor (menu only): on the home page the link jumps to that section instead.
 */
export function linkFields({ withAnchor = false, defaultType = 'custom' }: { withAnchor?: boolean; defaultType?: LinkType } = {}): Field[] {
  return [
    {
      type: 'row',
      fields: [
        {
          name: 'link_type',
          type: 'select',
          label: 'Pautan ke',
          required: true,
          defaultValue: defaultType,
          options: LINK_TYPES.map((o) => ({ ...o })),
          admin: { width: '50%' },
        },
        {
          name: 'page',
          type: 'relationship',
          relationTo: 'pages',
          label: 'Halaman',
          admin: { width: '50%', condition: isType('page') },
        },
        {
          name: 'campaign',
          type: 'relationship',
          relationTo: 'campaigns',
          label: 'Kempen',
          admin: { width: '50%', condition: isType('campaign') },
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL',
          admin: {
            width: '50%',
            condition: isType('custom'),
            description: 'Cth. /penaung, /#program (bahagian di laman utama) atau https://wa.me/60124758876',
          },
        },
      ],
    },
    ...(withAnchor
      ? [
          {
            name: 'home_anchor',
            type: 'text',
            label: 'Di laman utama, lompat ke bahagian',
            admin: {
              description:
                'Pilihan. Nama bahagian tanpa #, cth. "ketelusan". Di laman utama pautan ini terus ke bahagian itu; di halaman lain ia ikut pautan di atas.',
            },
          } as Field,
        ]
      : []),
  ]
}
