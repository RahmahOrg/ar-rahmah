// @vitest-environment node
import type { Payload } from 'payload'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { formCodeOf, linkForms, toBeriSalamForms } from '@/lib/berisalam'
import { syncBeriSalamCampaigns } from '@/lib/berisalam-sync'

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

/** Answer BeriSalam calls with these forms (or fail when null). */
function mockBeriSalam(forms: unknown[] | null) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      if (forms === null) throw new Error('down')
      return new Response(JSON.stringify({ id: 'pertubuhan_arrahmah_malaysia', name: 'AR-RAHMAH', campaigns: forms }), { status: 200 })
    }),
  )
}

type Row = { id: number; title: string; bcl_url: string | null; status: string; berisalam_closed?: boolean; _status: string }

/** Just enough of Payload for the sync: find, create, update. */
function fakePayload(rows: Row[]) {
  const created: Record<string, unknown>[] = []
  const updated: Array<{ id: number; data: Record<string, unknown>; draft?: boolean }> = []
  const payload = {
    find: async () => ({ docs: rows }),
    create: async ({ data }: { data: Record<string, unknown> }) => {
      created.push(data)
      return { id: 99, ...data }
    },
    update: async (a: { id: number; data: Record<string, unknown>; draft?: boolean }) => {
      updated.push({ id: a.id, data: a.data, draft: a.draft })
      return { id: a.id }
    },
    logger: { info: () => {} },
  } as unknown as Payload
  return { payload, created, updated }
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
    expect(r).toEqual({ ok: true, created: ['Borang baru'], closed: [], reopened: [] })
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
    expect(second.updated[0].data).toEqual({ status: 'Aktif', berisalam_closed: false })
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
