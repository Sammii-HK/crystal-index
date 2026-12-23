import { unstable_cache } from 'next/cache'
import { parseCatalogueResponse } from './catalogue-response'
import { findAndSerializeAllCrystals } from './helpers/serializeCrystalDates'

export const CRYSTALS_TAG = 'crystals'

/**
 * The crystal directory, read from the database once a day or after an admin edit
 * (POST /api/crystal-cache), never per visit: every visit used to wake the database.
 */
export const getCatalogue = unstable_cache(
  async () => {
    const catalogue = parseCatalogueResponse({ crystals: await findAndSerializeAllCrystals() })
    // Throwing keeps a bad read out of the cache.
    if (!catalogue) throw new Error('Crystal catalogue has an unexpected shape')
    return catalogue
  },
  ['crystal-catalogue'],
  { revalidate: 86400, tags: [CRYSTALS_TAG] }
)
