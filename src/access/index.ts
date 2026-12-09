import type { Access, FieldAccess, Where } from 'payload'

/** Roles stored on users.role */
export type Role = 'super-admin' | 'admin' | 'editor' | 'penulis'

/** Roles that work on all content (everything except Penulis). */
export const isStaffRole = (r: Role | undefined): boolean => r === 'super-admin' || r === 'admin' || r === 'editor'

/** Roles an Admin may give or manage. Admin and Super Admin accounts are Super Admin's job. */
export const ADMIN_MANAGED_ROLES: Role[] = ['editor', 'penulis']

type MaybeUser = { role?: Role | null } | null | undefined

export const roleOf = (user: unknown): Role | undefined => (user as MaybeUser)?.role ?? undefined

export const anyone: Access = () => true
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)
export const isSuperAdmin: Access = ({ req: { user } }) => roleOf(user) === 'super-admin'
export const isEditorOrAbove: Access = ({ req: { user } }) => isStaffRole(roleOf(user))

/**
 * Read access for Kempen and Halaman: Editor and Super Admin read everything (drafts included);
 * Penulis and the public read published documents only (drafts there are hidden from Penulis).
 */
export const publishedOrEditor: Access = ({ req: { user } }) => {
  if (isStaffRole(roleOf(user))) return true
  return { _status: { equals: 'published' } }
}

/** Super Admin and Admin see every user; everyone else only their own account. */
export const isSuperAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  const r = roleOf(user)
  if (r === 'super-admin' || r === 'admin') return true
  return { id: { equals: user.id } }
}

/** Super Admin and Admin may open Pengguna admin and add users (Admin: Editor/Penulis only, see Users hooks). */
export const canManageUsers: Access = ({ req: { user } }) => {
  const r = roleOf(user)
  return r === 'super-admin' || r === 'admin'
}

/**
 * Update a user: Super Admin any; Admin their own account plus Editor/Penulis accounts;
 * Editor/Penulis their own account only.
 */
export const canUpdateUser: Access = ({ req: { user } }) => {
  if (!user) return false
  const r = roleOf(user)
  if (r === 'super-admin') return true
  if (r === 'admin') {
    const where: Where = { or: [{ id: { equals: user.id } }, { role: { in: ADMIN_MANAGED_ROLES } }] }
    return where
  }
  return { id: { equals: user.id } }
}

/** Delete a user: Super Admin any (except via hooks); Admin only Editor/Penulis accounts. */
export const canDeleteUser: Access = ({ req: { user } }) => {
  const r = roleOf(user)
  if (r === 'super-admin') return true
  if (r === 'admin') return { role: { in: ADMIN_MANAGED_ROLES } }
  return false
}

export const superAdminField: FieldAccess = ({ req: { user } }) => roleOf(user) === 'super-admin'
export const userManagerField: FieldAccess = ({ req: { user } }) => {
  const r = roleOf(user)
  return r === 'super-admin' || r === 'admin'
}

/** Hide a collection/global in the admin nav from Penulis (they only work on Berita). */
export const hideFromPenulis = ({ user }: { user: unknown }) => roleOf(user) === 'penulis'
