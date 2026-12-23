import type { CollectionBeforeChangeHook, CollectionBeforeDeleteHook, CollectionConfig, PayloadRequest } from 'payload'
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

/** The password reset e-mail, in Malay, in the site colours. The link opens /admin/reset/<token>. */
function resetEmailHTML(req: PayloadRequest | undefined, token: string, user?: { name?: string | null }): string {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || req?.payload.config.serverURL || '').replace(/\/$/, '')
  const url = `${base}/admin/reset/${encodeURIComponent(token)}`
  const hi = user?.name ? `Assalamualaikum ${escapeHtml(user.name)},` : 'Assalamualaikum,'
  return `<!doctype html><html><body style="margin:0;background:#f7f4ec;font-family:Arial,Helvetica,sans-serif;color:#13294f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:8px;overflow:hidden">
<tr><td style="background:#13294f;padding:20px 28px;color:#ffffff;font:600 20px Georgia,serif">Ar Rahmah Malaysia <span style="color:#e9b824;font:14px Arial,sans-serif">· CMS</span></td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.6">
<p style="margin:0 0 12px">${hi}</p>
<p style="margin:0 0 20px">Kami terima permintaan untuk menetapkan semula kata laluan akaun CMS anda. Tekan butang di bawah dan pilih kata laluan baharu. Pautan ini sah selama 1 jam.</p>
<p style="margin:0 0 24px"><a href="${url}" style="display:inline-block;background:#e9b824;color:#13294f;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:6px">Tetapkan kata laluan baharu</a></p>
<p style="margin:0 0 8px;font-size:14px;color:#55627a">Jika butang tidak berfungsi, salin pautan ini ke pelayar:</p>
<p style="margin:0 0 20px;font-size:13px;word-break:break-all"><a href="${url}" style="color:#13294f">${url}</a></p>
<p style="margin:0;font-size:14px;color:#55627a">Tidak meminta? Abaikan e-mel ini. Kata laluan anda tidak berubah.</p>
</td></tr></table></td></tr></table></body></html>`
}

const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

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
  auth: {
    // "Lupa kata laluan?" on the login page e-mails a reset link (needs SMTP, see payload.config.ts). Link valid 1 hour.
    forgotPassword: {
      expiration: 60 * 60 * 1000,
      generateEmailSubject: () => 'Tetapkan semula kata laluan CMS Ar Rahmah',
      generateEmailHTML: (args) => resetEmailHTML(args?.req, args?.token ?? '', args?.user as { name?: string | null } | undefined),
    },
  },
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
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'profile-photos',
      label: 'Gambar profil',
      admin: { description: 'Pilihan. Gambar muka, segi empat sama paling sesuai. Dipapar di bucu kanan atas dan di menu.' },
    },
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
