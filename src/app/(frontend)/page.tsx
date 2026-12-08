import type { Metadata } from 'next'
import { asSystemPage, missingSystemPage, SystemPageView, systemPageMetadata } from '@/components/SystemPage'
import { getSystemPage } from '@/lib/content'

export const dynamic = 'force-dynamic'

const META: Metadata = {
  title: 'Pertubuhan Ar Rahmah Malaysia',
  description: 'Dakwah, pendidikan dan kebajikan untuk anak-anak mualaf dan masyarakat pedalaman di Utara Thailand sejak 2013.',
}
export const generateMetadata = (): Promise<Metadata> => systemPageMetadata('home', META)

/** Home (/): the "home" system page. BUILD-NOTES §14. */
export default async function HomePage() {
  const doc = asSystemPage(await getSystemPage('home'), 'home')
  if (!doc) missingSystemPage('home')
  return <SystemPageView doc={doc} />
}
