import type { Metadata } from 'next'
import { asSystemPage, missingSystemPage, SystemPageView, systemPageMetadata } from '@/components/SystemPage'
import { getSystemPage } from '@/lib/content'

export const dynamic = 'force-dynamic'

const META: Metadata = {
  title: 'Ketelusan kewangan, Ar Rahmah Malaysia',
  description: 'Perbelanjaan tahunan, pecahan agihan dana dan laporan rasmi Pertubuhan Ar Rahmah Malaysia.',
}
export const generateMetadata = (): Promise<Metadata> => systemPageMetadata('ketelusan', META)

/** /ketelusan: the "ketelusan" system page. BUILD-NOTES §14. */
export default async function KetelusanPage() {
  const doc = asSystemPage(await getSystemPage('ketelusan'), 'ketelusan')
  if (!doc) missingSystemPage('ketelusan')
  return <SystemPageView doc={doc} />
}
