'use client'
import { useRowLabel } from '@payloadcms/ui'
import React from 'react'

/** Array row label = the row's "title" (falls back to "Item n"). */
export function TitleRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string }>()
  return <span>{data?.title || `Item ${(rowNumber ?? 0) + 1}`}</span>
}

/** Array row label = the row's "name" (+ percent when set). */
export function NameRowLabel() {
  const { data, rowNumber } = useRowLabel<{ name?: string; percent?: number | null }>()
  const pct = typeof data?.percent === 'number' ? ` · ${data.percent}%` : ''
  return <span>{data?.name ? data.name + pct : `Bidang ${(rowNumber ?? 0) + 1}`}</span>
}

/** Array row label = the row's "label" (menu items, buttons). */
export function LabelRowLabel() {
  const { data, rowNumber } = useRowLabel<{ label?: string }>()
  return <span>{data?.label || `Pautan ${(rowNumber ?? 0) + 1}`}</span>
}

/** Array row label = "label: value" (campaign facts, statistics). */
export function LabelValueRowLabel() {
  const { data, rowNumber } = useRowLabel<{ label?: string; value?: string; caption?: string }>()
  const a = data?.label || data?.value
  const b = data?.label ? data?.value : data?.caption
  return <span>{a ? (b ? `${a}: ${b}` : a) : `Item ${(rowNumber ?? 0) + 1}`}</span>
}

/** Array row label = the FAQ question. */
export function QuestionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ question?: string }>()
  return <span>{data?.question || `Soalan ${(rowNumber ?? 0) + 1}`}</span>
}

/** Array row label = the row's "text" (steps, bullets, paragraphs), cut to one short line. */
export function TextRowLabel() {
  const { data, rowNumber } = useRowLabel<{ text?: string }>()
  const t = (data?.text || '').replace(/\s+/g, ' ').trim()
  return <span>{t ? (t.length > 80 ? `${t.slice(0, 79)}…` : t) : `Baris ${(rowNumber ?? 0) + 1}`}</span>
}
