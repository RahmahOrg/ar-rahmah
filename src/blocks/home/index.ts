/* Area "home": blocks that belong to the home page (/) (BUILD-NOTES §14). Owner: the home porting agent.
 * One file per block in this folder, listed here in picker order. The home list blocks (Islamic Centre table, spending
 * chart, home campaigns) are in src/blocks/data (DATA_BLOCKS_HOME); "Berita terkini" is the common latestNews block. */
import type { Block } from 'payload'
import { HomeAboutBlock } from './about'
import { HomeDonateBlock } from './donate'
import { HomeHeroBlock } from './hero'
import { HomeProgrammesBlock } from './programmes'
import { HomeVisionBlock } from './vision'

export const HOME_BLOCKS: Block[] = [HomeHeroBlock, HomeAboutBlock, HomeVisionBlock, HomeProgrammesBlock, HomeDonateBlock]
