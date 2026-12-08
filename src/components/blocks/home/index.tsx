/* Area "home": block slug → component (BUILD-NOTES §14). One file per block component in this folder, mapped here.
 * Must have exactly the slugs of src/blocks/home/index.ts. */
import type { BlockMap } from '../types'
import { HomeAbout } from './About'
import { HomeDonate } from './Donate'
import { HomeHero } from './Hero'
import { HomeProgrammes } from './Programmes'
import { HomeVision } from './Vision'

export const HOME_BLOCK_COMPONENTS: BlockMap = {
  'home-hero': HomeHero,
  'home-about': HomeAbout,
  'home-vision': HomeVision,
  'home-programmes': HomeProgrammes,
  'home-donate': HomeDonate,
}
