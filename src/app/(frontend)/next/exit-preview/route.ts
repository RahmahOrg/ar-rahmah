import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { isSafePath } from '@/lib/preview'

/** Leave draft preview: /next/exit-preview?path=/kempen/x (back to the published page). */
export async function GET(req: NextRequest): Promise<Response> {
  ;(await draftMode()).disable()
  const path = req.nextUrl.searchParams.get('path')
  redirect(isSafePath(path) ? path : '/')
}
