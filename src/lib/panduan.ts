/* "Panduan" downloads for logged-in staff (BUILD-NOTES section 21): the training manual and slides as PDF.
 * Files live in /panduan in the repo (not in /public), so only logged-in users can download them:
 * GET /api/panduan/manual and /api/panduan/slide. */
import fs from 'node:fs/promises'
import path from 'node:path'
import type { Endpoint } from 'payload'

export const PANDUAN_FILES = {
  manual: { file: 'Manual-Pengguna-CMS-Ar-Rahmah.pdf', label: 'Manual pengguna (PDF)' },
  slide: { file: 'Slide-Latihan-CMS-Ar-Rahmah.pdf', label: 'Slide latihan (PDF)' },
} as const

export type PanduanKey = keyof typeof PANDUAN_FILES

export const panduanEndpoint: Endpoint = {
  path: '/panduan/:key',
  method: 'get',
  handler: async (req) => {
    if (!req.user) return Response.json({ error: 'Sila log masuk.' }, { status: 401 })
    const key = String(req.routeParams?.key ?? '') as PanduanKey
    const item = PANDUAN_FILES[key]
    if (!item) return Response.json({ error: 'Tiada fail.' }, { status: 404 })
    try {
      const buf = await fs.readFile(path.join(process.cwd(), 'panduan', item.file))
      return new Response(new Uint8Array(buf), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `${new URL(req.url ?? 'http://x').searchParams.has('lihat') ? 'inline' : 'attachment'}; filename="${item.file}"`,
          'Cache-Control': 'private, no-store',
        },
      })
    } catch {
      return Response.json({ error: 'Fail belum dimuat naik.' }, { status: 404 })
    }
  },
}
