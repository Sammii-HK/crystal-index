import type { NextApiRequest, NextApiResponse } from 'next'
import { Crystal } from '@prisma/client'
import prisma from '../../../../lib/prisma';
import { getUserFromAPISession } from '../../../../lib/session';
import { checkSuperUser } from '../../../../lib/helpers/checkUser';


type CrystalProps = {
  crystal: Crystal | undefined,
  error?: string,
}

export default async function main(
  req: NextApiRequest,
  res: NextApiResponse<CrystalProps>
) {
  const user = await getUserFromAPISession(req, res);
  if (!user) return res.status(401).json({ crystal: undefined, error: "You need to sign in." });
  if (!checkSuperUser(user)) return res.status(403).json({ crystal: undefined, error: "You do not have access to update a crystal." });

  const { crystal, imageIds }: { 
    crystal: Crystal, 
    imageIds: number[],
  } = req.body;
  const { id } = req.query

  try {
    const result = await prisma().crystal.update({
      where: { id: parseInt(id as string) },
      data: {
        ...crystal,
        image: {
          set: imageIds.map(id => ({ id })),
        },
      }
    });

    res.status(200).json({ crystal: result });
    return result
  } catch (err) {
    console.log(err);
    res.status(403).json({ crystal: undefined, error: `Error occured while updating a crystal id: ${id}.` });
  }
}

