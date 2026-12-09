import type { CollectionBeforeChangeHook, CollectionBeforeDeleteHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { GROUP } from '../admin/groups'
import {
  ADMIN_MANAGED_ROLES,
  canDeleteUser,
  canManageUsers,
  canUpdateUser,
  isSuperAdminOrSelf,
  roleOf,
  userManagerField,
  type Role,
} from '../access'

/**
 * Admin may add, edit and delete Editor and Penulis accounts only.
 * They may not create or promote anyone to Admin/Super Admin, and may not change their own role.
 * Access rules already filter which rows Admin can touch; this hook guards the role value itself.
 */
const guardRoleChange: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  if (roleOf(req.user) !== 'admin') return data
  const next = (data.role ?? originalDoc?.role) as Role | undefined
  const prev = originalDoc?.role as Role | undefined
  const isSelf = operation === 'update' && originalDoc?.id === req.user?.id
  if (isSelf) {
    if (next !== prev) throw new APIError('Admin tidak boleh menukar peranan sendiri.', 403, null, true)
    return data
  }
  if (!next || !ADMIN_MANAGED_ROLES.includes(next)) {
    throw new APIError('Admin hanya boleh menguruskan pengguna Editor dan Penulis.', 403, null, true)
  }
  return data
}

/** Nobody deletes their own account here (avoids locking the last Super Admin out by mistake). */
const preventSelfDelete: CollectionBeforeDeleteHook = ({ id, req }) => {
  if (req.user && String(req.user.id) === String(id)) {
    throw new APIError('Anda tidak boleh memadam akaun sendiri.', 403, null, true)
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Pengguna admin', plural: 'Pengguna admin' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: GROUP.settings,
    description: 'Orang yang boleh log masuk ke sistem ini, dan peranan mereka.',
    hidden: ({ user }) => {
      const r = roleOf(user)
      return r !== 'super-admin' && r !== 'admin'
    },
  },
  auth: true,
  access: {
    read: isSuperAdminOrSelf,
    create: canManageUsers,
    update: canUpdateUser,
    delete: canDeleteUser,
    admin: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [guardRoleChange],
    beforeDelete: [preventSelfDelete],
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
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Penulis', value: 'penulis' },
      ],
      // Admin only sees the roles they may give (plus the current value, so an Admin's own role still shows).
      filterOptions: ({ options, req, data }) => {
        if (roleOf(req.user) !== 'admin') return options
        return options.filter((o) => {
          const v = typeof o === 'string' ? o : o.value
          return ADMIN_MANAGED_ROLES.includes(v as Role) || v === data?.role
        })
      },
      access: { create: userManagerField, update: userManagerField },
      admin: {
        description:
          'Super Admin: semua termasuk semua pengguna. Admin: semua kandungan dan tetapan, serta urus pengguna Editor dan Penulis. Editor: semua kandungan kecuali pengguna. Penulis: tulis berita sahaja (draf, tidak boleh terbit).',
      },
    },
  ],
}
