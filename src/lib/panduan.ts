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
      const file = path.join(process.cwd(), 'panduan', item.file)
      const stat = await fs.stat(file)
      const size = stat.size
      const etag = `"${size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`
      const inline = new URL(req.url ?? 'http://x').searchParams.has('lihat')
      const headers: Record<string, string> = {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${item.file}"`,
        // Kept by the browser for an hour (private: never by shared caches); Range lets Chrome show page 1 early.
        'Cache-Control': 'private, max-age=3600',
        'Accept-Ranges': 'bytes',
        ETag: etag,
      }
      if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers })
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '')
      if (range && (range[1] || range[2])) {
        let start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
        let end = range[1] && range[2] ? Number(range[2]) : size - 1
        end = Math.min(end, size - 1)
        if (start > end || start >= size) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } })
        start = Math.max(0, start)
        const fh = await fs.open(file, 'r')
        try {
          const buf = Buffer.alloc(end - start + 1)
          await fh.read(buf, 0, buf.length, start)
          return new Response(new Uint8Array(buf), {
            status: 206,
            headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(buf.length) },
          })
        } finally {
          await fh.close()
        }
      }
      const buf = await fs.readFile(file)
      return new Response(new Uint8Array(buf), { headers: { ...headers, 'Content-Length': String(size) } })
    } catch {
      return Response.json({ error: 'Fail belum dimuat naik.' }, { status: 404 })
    }
  },
}
