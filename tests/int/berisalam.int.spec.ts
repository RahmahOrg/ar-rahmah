// @vitest-environment node
import type { Payload } from 'payload'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { formCodeOf, linkForms, toBeriSalamForms } from '@/lib/berisalam'
import { richTextIsEmpty } from '@/lib/berisalam-content'
import { syncBeriSalamCampaigns } from '@/lib/berisalam-sync'
import configPromise from '@/payload.config'

/** The real (sanitized) config: the HTML -> rich text converter needs the editor setup from it. */
let config: unknown
beforeAll(async () => {
  config = await configPromise
})

const HOST = 'https://arrahmahmalaysia.org'
const apiForm = (code: string, extra: Record<string, unknown> = {}) => ({
  id: 1,
  title: `Borang ${code}`,
  code,
  url: `${HOST}/form/${code}`,
  targeted_amount: 300000,
  transactions_sum: '1750.00',
  descriptions: '<p>Bantu&nbsp;anak <b>mualaf</b></p>',
  ...extra,
})

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
const IMG = 'https://cdn.berisalam.com/forms/gambar-kempen.png'

/** Answer BeriSalam calls with these forms (or fail when null). Picture links answer with a tiny PNG. */
function mockBeriSalam(forms: unknown[] | null) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string | URL) => {
      if (String(url).endsWith('.png')) return new Response(PNG, { status: 200, headers: { 'content-type': 'image/png' } })
      if (forms === null) throw new Error('down')
      return new Response(JSON.stringify({ id: 'pertubuhan_arrahmah_malaysia', name: 'AR-RAHMAH', campaigns: forms }), { status: 200 })
    }),
  )
}

type Row = {
  id: number
  title: string
  bcl_url: string | null
  status: string
  berisalam_closed?: boolean
  _status: string
  summary?: string | null
  body?: unknown
  cover?: unknown
  end_date?: string | null
  berisalam_src?: unknown
}

/** Just enough of Payload for the sync: find, create (campaigns and media), update. */
function fakePayload(rows: Row[]) {
  const created: Record<string, unknown>[] = []
  type File = { name: string; mimetype: string; size: number }
  const media: Array<{ data: Record<string, unknown>; file?: File }> = []
  const updated: Array<{ id: number; data: Record<string, unknown>; draft?: boolean }> = []
  const payload = {
    config,
    find: async () => ({ docs: rows }),
    create: async ({ collection, data, file }: { collection: string; data: Record<string, unknown>; file?: File }) => {
      if (collection === 'media') {
        media.push({ data, file })
        return { id: 500 + media.length }
      }
      created.push(data)
      return { id: 99, ...data }
    },
    update: async (a: { id: number; data: Record<string, unknown>; draft?: boolean }) => {
      updated.push({ id: a.id, data: a.data, draft: a.draft })
      return { id: a.id }
    },
    logger: { info: () => {}, warn: () => {} },
  } as unknown as Payload
  return { payload, created, updated, media }
}

afterEach(() => vi.unstubAllGlobals())

describe('BeriSalam form list', () => {
  it('maps the API answer to forms with embed links, numbers and plain text', () => {
    const [f] = toBeriSalamForms({ campaigns: [apiForm('ar-rahmah-malaysia')] })
    expect(f).toMatchObject({
      code: 'ar-rahmah-malaysia',
      url: `${HOST}/form/ar-rahmah-malaysia`,
      embed: `${HOST}/embed/form/ar-rahmah-malaysia`,
      target: 300000,
      raised: 1750,
      description: 'Bantu anak mualaf',
    })
  })

  it('skips forms without a usable link and treats null sums as 0', () => {
    const forms = toBeriSalamForms({ campaigns: [apiForm('ok', { transactions_sum: null }), apiForm('bad', { url: 'not a link' })] })
    expect(forms.map((f) => [f.code, f.raised])).toEqual([['ok', 0]])
  })

  it('links a form to the campaign whose link points at it (embed or normal link)', () => {
    const forms = toBeriSalamForms({ campaigns: [apiForm('a'), apiForm('b')] })
    const linked = linkForms(forms, [{ id: 7, title: 'Kempen A', bcl_url: `${HOST}/embed/form/a` }])
    expect(linked.map((f) => f.campaign?.id ?? null)).toEqual([7, null])
    expect(formCodeOf(`${HOST}/form/B`)).toBe('b')
  })
})

describe('BeriSalam sync', () => {
  it('creates a published campaign for a new form', async () => {
    mockBeriSalam([apiForm('baru')])
    const { payload, created } = fakePayload([])
    const r = await syncBeriSalamCampaigns(payload)
    expect(r).toEqual({ ok: true, created: ['Borang baru'], closed: [], reopened: [], updated: [] })
    expect(created[0]).toMatchObject({ title: 'Borang baru', status: 'Aktif', bcl_url: `${HOST}/embed/form/baru`, _status: 'published' })
  })

  it('does not create a second campaign for a form that has one (even a draft)', async () => {
    mockBeriSalam([apiForm('ada')])
    const { payload, created } = fakePayload([{ id: 1, title: 'Ada', bcl_url: `${HOST}/embed/form/ada`, status: 'Aktif', _status: 'draft' }])
    await syncBeriSalamCampaigns(payload)
    expect(created).toEqual([])
  })

  it('ends a campaign whose form was switched off, and reopens it when the form is back', async () => {
    const row: Row = { id: 3, title: 'Lama', bcl_url: `${HOST}/embed/form/lama`, status: 'Aktif', _status: 'published' }
    mockBeriSalam([])
    const first = fakePayload([row])
    expect(await syncBeriSalamCampaigns(first.payload)).toMatchObject({ closed: ['Lama'] })
    expect(first.updated).toEqual([{ id: 3, data: { status: 'Tamat', berisalam_closed: true }, draft: false }])

    mockBeriSalam([apiForm('lama')])
    const second = fakePayload([{ ...row, status: 'Tamat', berisalam_closed: true }])
    expect(await syncBeriSalamCampaigns(second.payload)).toMatchObject({ reopened: ['Lama'] })
    expect(second.updated[0].data).toMatchObject({ status: 'Aktif', berisalam_closed: false })
  })

  it('does not reopen a campaign that staff ended by hand', async () => {
    mockBeriSalam([apiForm('manual')])
    const { payload, updated } = fakePayload([{ id: 4, title: 'Manual', bcl_url: `${HOST}/embed/form/manual`, status: 'Tamat', _status: 'published' }])
    await syncBeriSalamCampaigns(payload)
    expect(updated).toEqual([])
  })

  it('leaves campaigns on another host alone', async () => {
    mockBeriSalam([])
    const { payload, updated } = fakePayload([
      { id: 5, title: 'Lain', bcl_url: 'https://kiswahprihatin.berisalam.net/embed/form/x', status: 'Aktif', _status: 'published' },
    ])
    await syncBeriSalamCampaigns(payload)
    expect(updated).toEqual([])
  })

  it('changes nothing when BeriSalam cannot be reached', async () => {
    mockBeriSalam(null)
    const { payload, created, updated } = fakePayload([{ id: 6, title: 'X', bcl_url: `${HOST}/embed/form/x`, status: 'Aktif', _status: 'published' }])
    const r = await syncBeriSalamCampaigns(payload)
    expect(r.ok).toBe(false)
    expect([created, updated]).toEqual([[], []])
  })
})

describe('BeriSalam content', () => {
  const html = '<p>Bantu <strong>anak mualaf</strong> di Utara Thailand.</p><ul><li>Makanan</li><li>Buku</li></ul>'
  const withContent = (extra: Record<string, unknown> = {}) =>
    apiForm('isi', {
      descriptions: html,
      thumbnail: IMG,
      campaigns: { data: [{ name: 'A', end_date: '2027-03-31' }, { name: 'B', end_date: '2027-01-15' }] },
      ...extra,
    })
  const row = (extra: Partial<Row> = {}): Row => ({
    id: 8,
    title: 'Isi',
    bcl_url: `${HOST}/embed/form/isi`,
    status: 'Aktif',
    _status: 'published',
    ...extra,
  })

  it('reads the description, picture and last end date from the API', () => {
    const [f] = toBeriSalamForms({ campaigns: [withContent()] })
    expect(f).toMatchObject({ descriptionHtml: html, image: IMG, endDate: '2027-03-31' })
    const [open] = toBeriSalamForms({
      campaigns: [withContent({ thumbnail: 'http://not-https/x.png', campaigns: { data: [{ end_date: '2027-03-31' }, { end_date: null }] } })],
    })
    expect([open.image, open.endDate]).toEqual(['', null])
  })

  it('gives a new campaign the summary, story, picture and end date', async () => {
    mockBeriSalam([withContent()])
    const { payload, created, media } = fakePayload([])
    await syncBeriSalamCampaigns(payload)
    const c = created[0]
    expect(c).toMatchObject({ summary: 'Bantu anak mualaf di Utara Thailand.', cover: 501 })
    expect(richTextIsEmpty(c.body)).toBe(false)
    expect(JSON.stringify(c.body)).toContain('anak mualaf')
    expect(JSON.stringify(c.body)).toContain('"listType":"bullet"')
    expect(new Date(c.end_date as string).toISOString()).toBe('2027-03-31T04:00:00.000Z') // midday in Malaysia
    expect(media[0].file).toMatchObject({ mimetype: 'image/png', name: 'berisalam-gambar-kempen.png' })
    expect(media[0].data).toEqual({ alt: 'Borang isi' })
  })

  it('fills only the empty fields of an existing campaign', async () => {
    mockBeriSalam([withContent()])
    const story = { root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Tulisan admin' }] }] } }
    const { payload, updated, media } = fakePayload([row({ summary: 'Ringkasan admin', body: story, cover: 12 })])
    const r = await syncBeriSalamCampaigns(payload)
    expect(r).toMatchObject({ updated: ['Isi'] })
    const data = updated[0].data
    expect(Object.keys(data).sort()).toEqual(['berisalam_src', 'end_date'])
    expect(media).toEqual([])
  })

  it('does not refill a field the admin cleared, until BeriSalam has new content', async () => {
    mockBeriSalam([withContent()])
    const first = fakePayload([row()])
    await syncBeriSalamCampaigns(first.payload)
    const src = first.updated[0].data.berisalam_src
    expect(first.updated[0].data).toMatchObject({ cover: 501, summary: expect.any(String) })

    // Admin removed the summary, story and picture. Same BeriSalam content: nothing is filled again.
    const again = fakePayload([row({ berisalam_src: src, end_date: '2027-03-31T04:00:00.000Z' })])
    expect(await syncBeriSalamCampaigns(again.payload)).toMatchObject({ updated: [] })
    expect(again.updated).toEqual([])

    // New description in BeriSalam: the empty fields are filled with it.
    mockBeriSalam([withContent({ descriptions: '<p>Teks baharu</p>' })])
    const changed = fakePayload([row({ berisalam_src: src, end_date: '2027-03-31T04:00:00.000Z' })])
    await syncBeriSalamCampaigns(changed.payload)
    expect(changed.updated[0].data).toMatchObject({ summary: 'Teks baharu' })
    expect(changed.updated[0].data.cover).toBeUndefined()
  })

  it('follows the end date, but never clears a date the admin set by hand', async () => {
    const open = withContent({ campaigns: { data: [{ end_date: null }] } })
    mockBeriSalam([open])
    const fromBeriSalam = fakePayload([row({ end_date: '2027-03-31T04:00:00.000Z', berisalam_src: { end: '2027-03-31' } })])
    await syncBeriSalamCampaigns(fromBeriSalam.payload)
    expect(fromBeriSalam.updated[0].data).toMatchObject({ end_date: null })

    const byHand = fakePayload([row({ end_date: '2027-06-30T04:00:00.000Z' })])
    await syncBeriSalamCampaigns(byHand.payload)
    expect(byHand.updated[0]?.data.end_date).toBeUndefined()
  })

  it('leaves a campaign that staff ended by hand untouched', async () => {
    mockBeriSalam([withContent()])
    const { payload, updated } = fakePayload([row({ status: 'Tamat' })])
    await syncBeriSalamCampaigns(payload)
    expect(updated).toEqual([])
  })
})

describe('BeriSalam cache', () => {
  it('shows the last good list while BeriSalam is down, and calls it at most once a minute', async () => {
    vi.resetModules()
    const { fetchBeriSalamForms } = await import('@/lib/berisalam')
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      mockBeriSalam([apiForm('a')])
      expect((await fetchBeriSalamForms()).ok).toBe(true)

      vi.setSystemTime(Date.now() + 61_000) // cache expired, BeriSalam now down
      mockBeriSalam(null)
      const down = vi.mocked(fetch)
      const r = await fetchBeriSalamForms()
      expect(r.ok && r.forms.map((f) => f.code)).toEqual(['a'])
      await fetchBeriSalamForms()
      await fetchBeriSalamForms()
      expect(down).toHaveBeenCalledTimes(1)

      // The sync asks for fresh data and must see the failure, not the old list.
      expect((await fetchBeriSalamForms({ fresh: true })).ok).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
})
