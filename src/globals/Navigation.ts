import type { GlobalConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { linkFields } from '../fields/link'
import { globalAccess, globalAdmin } from './shared'

const rowLabel = { components: { RowLabel: '/admin/components/RowLabel#LabelRowLabel' } }

/** Header menu and footer links of every public page. The gold "Sumbang" button is fixed and not listed here. */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menu laman web',
  access: globalAccess,
  admin: globalAdmin(
    GROUP.settings,
    'Menu di atas setiap halaman (dan menu telefon), serta pautan "Laman" di kaki halaman. Butang emas "Sumbang" sentiasa ada di hujung menu.',
    '/',
  ),
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Menu atas',
          description: 'Turutan dari kiri ke kanan. Item yang ada "Sub-menu" menjadi senarai jatuh (dropdown); di telefon ia disenaraikan di bawahnya.',
          fields: [
            {
              name: 'header',
              type: 'array',
              label: 'Item menu',
              labels: { singular: 'Item menu', plural: 'Item menu' },
              maxRows: 10,
              admin: { ...rowLabel, initCollapsed: true },
              fields: [
                { name: 'label', type: 'text', label: 'Teks', required: true },
                ...linkFields({ withAnchor: true }),
                {
                  name: 'children',
                  type: 'array',
                  label: 'Sub-menu (pilihan)',
                  labels: { singular: 'Pautan', plural: 'Sub-menu' },
                  maxRows: 8,
                  admin: { ...rowLabel, initCollapsed: true },
                  fields: [{ name: 'label', type: 'text', label: 'Teks', required: true }, ...linkFields({ withAnchor: true })],
                },
              ],
            },
          ],
        },
        {
          label: 'Kaki halaman',
          description: 'Lajur pautan di kaki halaman, selepas lajur Hubungi dan Sumbangan (yang datang dari Maklumat pertubuhan).',
          fields: [
            {
              name: 'footer',
              type: 'array',
              label: 'Lajur pautan',
              labels: { singular: 'Lajur', plural: 'Lajur pautan' },
              maxRows: 3,
              admin: { components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' } },
              fields: [
                { name: 'title', type: 'text', label: 'Tajuk lajur', required: true },
                {
                  name: 'links',
                  type: 'array',
                  label: 'Pautan',
                  labels: { singular: 'Pautan', plural: 'Pautan' },
                  admin: { ...rowLabel, initCollapsed: true },
                  fields: [{ name: 'label', type: 'text', label: 'Teks', required: true }, ...linkFields({ withAnchor: true })],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
