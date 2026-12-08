import type { Access, FieldAccess } from 'payload'

/** Roles stored on users.role */
export type Role = 'super-admin' | 'editor' | 'penulis'

type MaybeUser = { role?: Role | null } | null | undefined

export const roleOf = (user: unknown): Role | undefined => (user as MaybeUser)?.role ?? undefined

export const anyone: Access = () => true
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)
export const isSuperAdmin: Access = ({ req: { user } }) => roleOf(user) === 'super-admin'
export const isEditorOrAbove: Access = ({ req: { user } }) => {
  const r = roleOf(user)
  return r === 'super-admin' || r === 'editor'
}

/**
 * Read access for Kempen and Halaman: Editor and Super Admin read everything (drafts included);
 * Penulis and the public read published documents only (drafts there are hidden from Penulis).
 */
export const publishedOrEditor: Access = ({ req: { user } }) => {
  const r = roleOf(user)
  if (r === 'super-admin' || r === 'editor') return true
  return { _status: { equals: 'published' } }
}

/** Super Admin sees every user; everyone else only their own account. */
export const isSuperAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (roleOf(user) === 'super-admin') return true
  return { id: { equals: user.id } }
}

export const superAdminField: FieldAccess = ({ req: { user } }) => roleOf(user) === 'super-admin'

/** Hide a collection/global in the admin nav from Penulis (they only work on Berita). */
export const hideFromPenulis = ({ user }: { user: unknown }) => roleOf(user) === 'penulis'
