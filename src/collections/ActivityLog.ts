import type { Access, CollectionConfig } from 'payload'
import { GROUP } from '../admin/groups'
import { roleOf } from '../access'
import { ACTIVITY_ACTIONS, ACTIVITY_SLUG, RETENTION_DAYS } from '../lib/activity'

const canRead: Access = ({ req: { user } }) => {
  const r = roleOf(user)
  return r === 'super-admin' || r === 'admin'
}

/**
 * Log aktiviti (read-only). Rows are written only by the hooks in src/lib/activity.ts (local API, overrideAccess);
 * nobody can add, edit or delete them from the admin or the REST API.
 */
export const ActivityLog: CollectionConfig = {
  slug: ACTIVITY_SLUG,
  labels: { singular: 'Log aktiviti', plural: 'Log aktiviti' },
  defaultSort: '-updatedAt',
  admin: {
    group: GROUP.settings,
    useAsTitle: 'title',
    defaultColumns: ['updatedAt', 'actor_label', 'action', 'target_label', 'title', 'count'],
    listSearchableFields: ['title', 'actor_label', 'changed'],
    description: `Siapa ubah apa, dan bila. Simpanan automatik oleh orang yang sama pada dokumen yang sama dalam 30 minit digabung dalam satu baris. Rekod disimpan ${RETENTION_DAYS} hari.`,
    hidden: ({ user }) => {
      const r = roleOf(user)
      return r !== 'super-admin' && r !== 'admin'
    },
    pagination: { defaultLimit: 50 },
  },
  access: {
    read: canRead,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  timestamps: true,
  fields: [
    { name: 'actor', type: 'relationship', relationTo: 'users', label: 'Pengguna', admin: { readOnly: true } },
    { name: 'actor_label', type: 'text', label: 'Oleh', admin: { readOnly: true } },
    {
      name: 'action',
      type: 'select',
      label: 'Tindakan',
      options: ACTIVITY_ACTIONS.map((a) => ({ ...a })),
      admin: { readOnly: true },
    },
    { name: 'target_label', type: 'text', label: 'Bahagian', admin: { readOnly: true } },
    { name: 'title', type: 'text', label: 'Dokumen', admin: { readOnly: true } },
    { name: 'changed', type: 'textarea', label: 'Medan diubah', admin: { readOnly: true } },
    { name: 'count', type: 'number', label: 'Kali', admin: { readOnly: true, description: 'Bilangan simpanan yang digabung dalam baris ini.' } },
    { name: 'target_slug', type: 'text', index: true, admin: { hidden: true } },
    { name: 'target_id', type: 'text', admin: { hidden: true } },
  ],
}
