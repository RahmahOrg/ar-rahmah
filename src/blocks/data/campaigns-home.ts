import type { Block } from 'payload'
import { about, BLOCK_GROUP, defineBlock, heading } from '../shared'

/**
 * "Kempen semasa" as on the home page (#kempen): navy band, heading + "Semua kempen" button, then up to 3 active
 * campaigns ticked "Papar di laman utama" (getHomeCampaigns), as a swipe rail on phones. Nothing is shown when there
 * are none. Rendered by src/components/blocks/data/CampaignsHome.tsx.
 */
export const CampaignsHomeBlock: Block = defineBlock(
  {
    slug: 'data-campaigns-home',
    interfaceName: 'DataCampaignsHomeBlock',
    labels: { singular: 'Kempen semasa (jalur biru)', plural: 'Kempen semasa (jalur biru)' },
    admin: { group: BLOCK_GROUP.data },
    fields: [
      about(
        'Sehingga 3 kempen aktif yang ditanda "Papar di laman utama" (menu Kempen). Bahagian ini tidak dipapar jika tiada kempen sedemikian.',
      ),
      heading('Tajuk', { defaultValue: 'Kempen semasa' }),
    ],
  },
  { anchor: 'kempen' },
)
