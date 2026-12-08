/* One mapper per system page. Do not edit: each agent edits only its own ./<page>.ts. */
import type { SystemKey } from '../../lib/system-pages'
import { mapAjk } from './ajk'
import { mapBerita } from './berita'
import { mapHome } from './home'
import { mapKetelusan } from './ketelusan'
import { mapPenaung } from './penaung'
import type { SystemPageMapper } from './types'

export const MAPPERS: Record<SystemKey, SystemPageMapper> = {
  home: mapHome,
  penaung: mapPenaung,
  ketelusan: mapKetelusan,
  ajk: mapAjk,
  berita: mapBerita,
}
