import { CampaignGrid } from '@/components/CampaignCard'
import { getHomeCampaigns } from '@/lib/content'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "data-campaigns-home" (home #kempen): navy band with the heading, "Semua kempen" and up to 3 active campaigns
 * ticked "Papar di laman utama" (rail on phones). Renders nothing when there are none. Same markup as the old home page.
 */
export async function CampaignsHome({ block: b, ctx }: BlockProps<BlockOf<'data-campaigns-home'>>) {
  const campaigns = await getHomeCampaigns()
  if (!campaigns.length) return null
  return (
    <section id={ctx.id} className="band-ink section kempen-home">
      <div className="container">
        <div className="head" data-reveal>
          <h2>{b.heading || 'Kempen semasa'}</h2>
          <div className="head-side">
            <a className="btn btn-line" href="/kempen">
              Semua kempen
            </a>
          </div>
        </div>
        <CampaignGrid campaigns={campaigns} className="news--rail" />
      </div>
    </section>
  )
}
