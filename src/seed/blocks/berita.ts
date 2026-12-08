/* /berita → system page "berita". The page title was HomePage.news_title (shared with the home #berita heading);
 * it is copied into the berita-list block. News items stay in the "news" collection (fetched at render time).
 * The home-page global is hidden by the home port; readOldGlobal still reads it. */
import type { SystemPageMapper } from './types'
import { readOldGlobal } from './types'

export const mapBerita: SystemPageMapper = async (payload) => {
  const home = await readOldGlobal(payload, 'home-page')
  return {
    meta_description: 'Berita dan aktiviti terkini Pertubuhan Ar Rahmah Malaysia di Utara Thailand.',
    layout: [
      // Same fallback as the old route. No anchor: #news-list-wrap is fixed in the markup.
      { blockType: 'berita-list', anchor: null, heading: home.news_title || 'Dari lapangan' },
    ],
  }
}
