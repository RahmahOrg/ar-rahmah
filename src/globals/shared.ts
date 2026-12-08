import type { Access, Field, GlobalConfig } from 'payload'
import { anyone, hideFromPenulis, isEditorOrAbove } from '../access'
import { previewURL } from '../lib/preview'

export const globalAccess: GlobalConfig['access'] = { read: anyone as Access, update: isEditorOrAbove as Access }

/**
 * Admin options shared by every global: nav group, hidden from Penulis, a short Malay description
 * saying where the content appears, and a "Lihat di laman" (preview) link to the public page.
 * The link goes through /next/preview, so it shows the latest draft (see src/lib/preview.ts).
 */
export const globalAdmin = (group: string, description: string, previewPath?: string): GlobalConfig['admin'] => ({
  group,
  description,
  hidden: hideFromPenulis,
  ...(previewPath ? { preview: () => previewURL(previewPath) } : {}),
})

/**
 * Drafts + autosave for a global, so edits show in Live Preview before "Terbitkan perubahan".
 * The public site reads the published copy (the main global row); drafts live in the versions table.
 */
export const globalDrafts: GlobalConfig['versions'] = { drafts: { autosave: { interval: 800 } }, max: 30 }

export const text = (name: string, label: string, extra: Record<string, unknown> = {}): Field =>
  ({ name, label, type: 'text', ...extra }) as Field
export const textarea = (name: string, label: string, extra: Record<string, unknown> = {}): Field =>
  ({ name, label, type: 'textarea', ...extra }) as Field

/** Array of { text } rows. */
export const textList = (name: string, label: string, rowLabel = 'Baris', extra: Record<string, unknown> = {}): Field =>
  ({
    name,
    label,
    type: 'array',
    labels: { singular: rowLabel, plural: label },
    fields: [{ name: 'text', type: 'text', label: 'Teks', required: true }],
    ...extra,
  }) as Field

/** Array of { title, text } rows. */
export const titleTextList = (name: string, label: string, rowLabel = 'Item', extra: Record<string, unknown> = {}): Field =>
  ({
    name,
    label,
    type: 'array',
    labels: { singular: rowLabel, plural: label },
    fields: [
      { name: 'title', type: 'text', label: 'Tajuk', required: true },
      { name: 'text', type: 'textarea', label: 'Teks' },
    ],
    ...extra,
  }) as Field

/** A read-only note at the top of a form, with an optional link (see src/admin/components/AdminNote.tsx). */
export const note = (name: string, text: string, href?: string, linkText?: string): Field => ({
  name,
  type: 'ui',
  admin: {
    components: {
      Field: { path: '/admin/components/AdminNote#AdminNote', clientProps: { text, href, linkText } },
    },
  },
})
