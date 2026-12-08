'use client'
import { Pill, useRowLabel } from '@payloadcms/ui'
import React from 'react'

type Row = { heading?: string | null; title?: string | null; hidden?: boolean | null }

/**
 * Header of a page-builder block row (blocks are added through defineBlock(), src/blocks/shared.ts):
 * "01 [Jenis blok] Tajuk bahagian · Disorok", so collapsed blocks stay recognisable.
 * `label` (the block type) comes from clientProps; the heading is read live from the form.
 */
export function BlockRowLabel({ label }: { label?: string }) {
  const { data, rowNumber } = useRowLabel<Row>()
  const text = (data?.heading || data?.title || '').trim()
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
      <span className="blocks-field__block-number">{String((rowNumber ?? 0) + 1).padStart(2, '0')}</span>
      <Pill className="blocks-field__block-pill" pillStyle="white" size="small">
        {label || 'Blok'}
      </Pill>
      {text ? (
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: data?.hidden ? 0.55 : 1 }}>{text}</span>
      ) : null}
      {data?.hidden ? (
        <Pill pillStyle="warning" size="small">
          Disorok
        </Pill>
      ) : null}
    </span>
  )
}
