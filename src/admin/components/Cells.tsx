'use client'
/* List-view cells (BUILD-NOTES section 20): every status as a coloured label, tick boxes as "✓ Ya" / "Tidak" instead of
 * Payload's true/false. Attached to the fields by withListCells() in src/admin/list-cells.ts. */
import { useTranslation } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import React from 'react'

type Tone = 'green' | 'amber' | 'blue' | 'grey' | 'navy'

/** Colour per stored value (any collection). Unknown values are grey. */
const TONE: Record<string, Tone> = {
  published: 'green',
  draft: 'amber',
  Aktif: 'green',
  Tamat: 'grey',
  Baharu: 'amber',
  Dihubungi: 'blue',
  Selesai: 'green',
  'super-admin': 'navy',
  admin: 'blue',
  editor: 'green',
  penulis: 'grey',
}

type Opt = { label?: unknown; value?: unknown } | string

function optionLabel(options: Opt[] | undefined, value: string, t: (k: string) => string): string {
  if (value === 'published') return t('version:published')
  if (value === 'draft') return t('version:draft')
  const o = options?.find((x) => (typeof x === 'string' ? x : x.value) === value)
  const l = typeof o === 'string' ? o : o?.label
  if (typeof l === 'string') return l.replace(/\s*\(.*\)$/, '') // "Aktif (borang dibuka)" -> "Aktif"
  if (l && typeof l === 'object') return String(Object.values(l as Record<string, string>)[0] ?? value)
  return value
}

export function StatusCell(props: DefaultCellComponentProps) {
  const { t } = useTranslation()
  const v = props.cellData == null ? '' : String(props.cellData)
  if (!v) return <span className="ar-tag ar-tag--empty">–</span>
  const options = (props.field as { options?: Opt[] }).options
  return (
    <span className={`ar-tag ar-tag--${TONE[v] ?? 'grey'}`}>
      <span className="ar-tag__dot" aria-hidden="true" />
      {optionLabel(options, v, t as unknown as (k: string) => string)}
    </span>
  )
}

export function YesNoCell(props: DefaultCellComponentProps) {
  return props.cellData ? (
    <span className="ar-tag ar-tag--green">✓ Ya</span>
  ) : (
    <span className="ar-tag ar-tag--off">Tidak</span>
  )
}
