/* Give list views readable cells (BUILD-NOTES section 20): status / role selects and the draft status as coloured
 * labels, tick boxes as "✓ Ya" / "Tidak". Components: src/admin/components/Cells.tsx. */
import type { CollectionConfig, Field } from 'payload'

const STATUS = '/admin/components/Cells#StatusCell'
const YESNO = '/admin/components/Cells#YesNoCell'
const STATUS_SELECTS = new Set(['status', 'role'])

function withCell<F extends Field>(f: F, Cell: string): F {
  const admin = (f as { admin?: Record<string, unknown> }).admin ?? {}
  const components = (admin.components as Record<string, unknown> | undefined) ?? {}
  if (components.Cell) return f
  return { ...f, admin: { ...admin, components: { ...components, Cell } } } as F
}

function walk(fields: Field[]): Field[] {
  return fields.map((f) => {
    if (f.type === 'checkbox') return withCell(f, YESNO)
    if (f.type === 'select' && 'name' in f && STATUS_SELECTS.has(f.name)) return withCell(f, STATUS)
    if (f.type === 'row' || f.type === 'collapsible') return { ...f, fields: walk(f.fields) }
    if (f.type === 'tabs') return { ...f, tabs: f.tabs.map((t) => ({ ...t, fields: walk(t.fields) })) }
    return f
  })
}

export function withListCells(c: CollectionConfig): CollectionConfig {
  const fields = walk(c.fields)
  // Payload adds _status (Draf / Diterbitkan) to collections with drafts and deep-merges a field of the same name
  // into it, so this only adds the cell.
  if (c.versions && typeof c.versions === 'object' && c.versions.drafts) {
    fields.push({
      name: '_status',
      type: 'select',
      label: 'Status terbit',
      options: [
        { label: 'Draf', value: 'draft' },
        { label: 'Diterbitkan', value: 'published' },
      ],
      admin: { components: { Cell: STATUS } },
    } as unknown as Field)
  }
  return { ...c, fields }
}
