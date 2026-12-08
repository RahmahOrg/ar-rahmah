import type { Metadata } from 'next'
import { asSystemPage, missingSystemPage, SystemPageView, systemPageMetadata } from '@/components/SystemPage'
import { getSystemPage } from '@/lib/content'

export const dynamic = 'force-dynamic'

const META: Metadata = {
  title: 'AJK & Penasihat, Ar Rahmah Malaysia',
  description: 'Barisan AJK Tertinggi dan penasihat Pertubuhan Ar Rahmah Malaysia.',
}
export const generateMetadata = (): Promise<Metadata> => systemPageMetadata('ajk', META)

/** /ajk: the "ajk" system page (blocks: page-head, data-committee ×2). BUILD-NOTES §14. */
export default async function AjkPage() {
  const doc = asSystemPage(await getSystemPage('ajk'), 'ajk')
  if (!doc) missingSystemPage('ajk')
  return <SystemPageView doc={doc} />
}
