import type { Access, CollectionConfig } from 'payload'
import { isLoggedIn, roleOf } from '../access'

/** Own photo, or any photo for Super Admin / Admin. */
const ownOrManager: Access = ({ req: { user } }) => {
  if (!user) return false
  const r = roleOf(user)
  if (r === 'super-admin' || r === 'admin') return true
  return { createdBy: { equals: user.id } }
}

/**
 * Profile photos of admin users (Profil saya › Gambar profil). Kept apart from Gambar (media) so they never show in
 * the site's picture library and are not public: only logged-in staff can load them (/api/profile-photos/file/…).
 * Hidden from the menu; added from the profile form.
 */
export const ProfilePhotos: CollectionConfig = {
  slug: 'profile-photos',
  labels: { singular: 'Gambar profil', plural: 'Gambar profil' },
  admin: { hidden: true, useAsTitle: 'filename' },
  access: {
    read: isLoggedIn,
    create: isLoggedIn,
    update: ownOrManager,
    delete: ownOrManager,
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && req.user) data.createdBy = req.user.id
        return data
      },
    ],
  },
  fields: [
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'Dimuat naik oleh',
      admin: { readOnly: true, hidden: true },
    },
  ],
  upload: {
    staticDir: 'media/profile',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    imageSizes: [{ name: 'avatar', width: 256, height: 256, position: 'centre' }],
    adminThumbnail: 'avatar',
    focalPoint: false,
    crop: false,
  },
}
