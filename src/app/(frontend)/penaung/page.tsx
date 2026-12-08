import type { Metadata } from 'next'
import { asSystemPage, missingSystemPage, SystemPageView, systemPageMetadata } from '@/components/SystemPage'
import { getSystemPage } from '@/lib/content'

export const dynamic = 'force-dynamic'

const META: Metadata = {
  title: 'Penaung Dakwah, Ar Rahmah Malaysia',
  description: 'Program Penaung Dakwah: kerjasama Smart Partnership untuk dakwah kepada komuniti Orang Bukit di Phayao dan Chiang Rai.',
}
export const generateMetadata = (): Promise<Metadata> => systemPageMetadata('penaung', META)

/** /penaung: the "penaung" system page. The interest form (InterestForm + actions.ts) stays in this folder. BUILD-NOTES §14. */
export default async function PenaungPage() {
  const doc = asSystemPage(await getSystemPage('penaung'), 'penaung')
  if (!doc) missingSystemPage('penaung')
  return <SystemPageView doc={doc} />
}
