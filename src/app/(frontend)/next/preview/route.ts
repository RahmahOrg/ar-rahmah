import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { getPayloadClient } from '@/lib/content'
import { isSafePath, previewSecret } from '@/lib/preview'

/**
 * Admin preview entry (Live Preview iframe and "Lihat di laman"): /next/preview?path=/kempen/x&secret=…
 * Checks the secret and that the visitor is logged in to the admin, turns on Next Draft Mode and redirects.
 * The content helpers then read drafts (src/lib/content.ts isPreview()).
 */
export async function GET(req: NextRequest): Promise<Response> {
  const path = req.nextUrl.searchParams.get('path')
  const secret = req.nextUrl.searchParams.get('secret')

  if (!isSafePath(path)) return new Response('Alamat pratonton tidak sah.', { status: 400 })
  if (!secret || secret !== previewSecret()) return new Response('Pratonton tidak dibenarkan.', { status: 403 })

  const payload = await getPayloadClient()
  let user: unknown = null
  try {
    user = (await payload.auth({ headers: req.headers })).user
  } catch {
    user = null
  }
  const draft = await draftMode()
  if (!user) {
    draft.disable()
    return new Response('Sila log masuk ke CMS dahulu untuk melihat pratonton.', { status: 403 })
  }

  draft.enable()
  redirect(path)
}
