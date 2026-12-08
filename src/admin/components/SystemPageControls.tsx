'use client'
import { FieldDescription, UnpublishButton, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React from 'react'

/** True on the 5 system pages (Laman Utama, Penaung Dakwah, Ketelusan, AJK & Penasihat, Berita). BUILD-NOTES §14.1. */
function useIsSystemPage(): boolean {
  const { data } = useDocumentInfo()
  const formKey = useFormFields(([fields]) => fields?.system_key?.value)
  return Boolean(formKey || (data as { system_key?: unknown } | undefined)?.system_key)
}

/**
 * pages: admin.components.edit.UnpublishButton. System pages cannot be unpublished (the route would 404; the server
 * refuses it too, see preventSystemUnpublish in collections/Pages.ts), so "Tarik balik" is not offered there.
 */
export function PageUnpublishButton() {
  const isSystem = useIsSystemPage()
  if (isSystem) return null
  return <UnpublishButton />
}

/** pages.slug description: fixed address on system pages, the normal help text elsewhere. */
export function PageSlugDescription({ path }: { path?: string }) {
  const isSystem = useIsSystemPage()
  const text = isSystem
    ? 'Alamat tetap halaman utama laman web. Ia tidak boleh ditukar.'
    : 'Dijana daripada tajuk. Boleh ditukar (huruf kecil, nombor dan "-"). Selepas diterbitkan, elakkan menukarnya supaya pautan lama tidak rosak. Untuk letak halaman ini di menu, tambah di Tetapan › Menu laman web.'
  return <FieldDescription description={text} path={path || 'slug'} />
}
