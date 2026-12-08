import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/** Navy band "Anda menaungi Ar Rahmah…" with the list of roles (bold word + text). Rendered by components/blocks/penaung/Roles.tsx. */
export const PenaungRolesBlock: Block = defineBlock({
  slug: 'penaung-roles',
  interfaceName: 'PenaungRolesBlock',
  labels: { singular: 'Peranan penaung', plural: 'Peranan penaung' },
  admin: { group: BLOCK_GROUP.penaung },
  fields: [
    about('Jalur biru gelap: tajuk dan senarai peranan penaung (perkataan tebal + penerangan pendek).'),
    heading('Tajuk', { required: true }),
    {
      name: 'roles',
      type: 'array',
      label: 'Peranan',
      labels: { singular: 'Peranan', plural: 'Peranan' },
      admin: { components: { RowLabel: '/admin/components/RowLabel#TitleRowLabel' } },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', label: 'Perkataan tebal', required: true, admin: { width: '40%' } },
            { name: 'text', type: 'text', label: 'Penerangan', admin: { width: '60%' } },
          ],
        },
      ],
    },
  ],
})
