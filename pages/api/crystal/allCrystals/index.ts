// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from 'next'
import { Crystal } from '@prisma/client'
import prisma from '../../../../lib/prisma';
import { serializeCrystal } from '../../../../lib/helpers/serializeCrystalDates';
import { SerialisableCrystalWithUser } from '../../../../lib/types/crystal';

type CrystalProps = {
  // crystals: Crystal[]
  crystals: SerialisableCrystalWithUser[]
}

// export const config = {
//   api: {
//     externalResolver: true,
//   },
// }

export default async function crystalsHandler(
  req: NextApiRequest,
  res: NextApiResponse<CrystalProps>
) {
  const results = await prisma().crystal.findMany({
    where: { createdById: process.env.SUPER_USER_ID },
    include: { 
        createdBy: { select: { username: true, name: true } },
        image: {select: {id: true, blobUrl: true}}, // Include blobUrl for optimization
        originLocation: {select: {placeName: true}},
        mementoLocation: {select: {placeName: true}},
        favouritedBy: { select: { id: true }},
        crystalInfo: true
      },
  });

  const serialisedCrystals = results.map(crystal => crystal && serializeCrystal(crystal))
  
  // The same public list for everyone, so the CDN answers repeat calls without waking the database.
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  return res.status(200).json({ crystals: serialisedCrystals })
  // return results.map(crystal => crystal && serializeCrystal(crystal))

}
