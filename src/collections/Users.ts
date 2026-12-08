import type { CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { isSuperAdmin, isSuperAdminOrSelf, superAdminField, roleOf } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Pengguna admin', plural: 'Pengguna admin' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: GROUP.settings,
    description: 'Orang yang boleh log masuk ke sistem ini, dan peranan mereka.',
    hidden: ({ user }) => roleOf(user) !== 'super-admin',
  },
  auth: true,
  access: {
    read: isSuperAdminOrSelf,
    create: isSuperAdmin,
    update: isSuperAdminOrSelf,
    delete: isSuperAdmin,
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama', admin: { description: 'Dipapar dalam ucapan selamat datang di papan pemuka.' } },
    {
      name: 'role',
      type: 'select',
      label: 'Peranan',
      required: true,
      defaultValue: 'penulis',
      saveToJWT: true,
      options: [
        { label: 'Super Admin', value: 'super-admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Penulis', value: 'penulis' },
      ],
      access: { create: superAdminField, update: superAdminField },
      admin: {
        description:
          'Super Admin: semua termasuk pengguna. Editor: semua kandungan kecuali pengguna. Penulis: tulis berita sahaja (draf, tidak boleh terbit).',
      },
    },
  ],
}
