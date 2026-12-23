/* A "paste your HTML" field (BUILD-NOTES §19): code editor in the admin, cleaned on every save by sanitizeHtml.
 * Used by the "HTML sendiri" block and by Halaman › Kandungan when "Guna HTML penuh" is chosen. */
import type { Field } from 'payload'
import { HTML_MAX_BYTES, sanitizeHtml } from '../lib/html-sanitize'

const HELP =
  'Tampal HTML dan CSS (<style>) di sini. Skrip, onclick, borang dan iframe selain YouTube/Vimeo/Google Maps dibuang sendiri semasa disimpan. ' +
  'Gambar: muat naik di Tetapan › Gambar dan guna alamatnya, atau gambar dalam HTML (base64). Gaya CSS di sini hanya terkena bahagian ini, bukan menu atau kaki laman.'

export function htmlField(name: string, label: string, opts: { required?: boolean; condition?: (data: Record<string, unknown>) => boolean } = {}): Field {
  return {
    name,
    type: 'code',
    label,
    admin: {
      language: 'html',
      description: HELP,
      editorOptions: { wordWrap: 'on', minimap: { enabled: false }, scrollBeyondLastLine: false },
      ...(opts.condition ? { condition: (data) => opts.condition!(data as Record<string, unknown>) } : {}),
    },
    validate: (value: unknown, { siblingData, data }: { siblingData?: unknown; data?: unknown }) => {
      const v = typeof value === 'string' ? value : ''
      const needed = opts.required && (!opts.condition || opts.condition((data ?? siblingData ?? {}) as Record<string, unknown>))
      if (needed && !v.trim()) return 'Tampal HTML dahulu.'
      if (new TextEncoder().encode(v).length > HTML_MAX_BYTES) return 'HTML terlalu besar (had 3 MB). Muat naik gambar di Tetapan › Gambar dan guna alamatnya, bukan base64.'
      return true
    },
    hooks: {
      beforeChange: [async ({ value }) => (typeof value === 'string' && value.trim() ? (await sanitizeHtml(value)).html : value)],
    },
  } as Field
}
