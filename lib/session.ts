import { GetServerSidePropsContext, NextApiRequest, NextApiResponse } from "next";
import { Session, getServerSession } from "next-auth";
import { authOptions } from "../pages/api/auth/[...nextauth]";
import { UserSession } from "./types/user";

// Read the session in-process. getSession() from next-auth/react would call the
// app back over HTTP, and returns null whenever that request fails.
export async function getUserFromAPISession(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) return null;
  // NextAuth nests the address under `user`; the role checks read it from the top.
  return { ...session, email: session.user?.email } as unknown as UserSession;
}

export async function getUserFromServerSidePropsContext(context: GetServerSidePropsContext) {
  const session = await getServerSession(
    context,
    authOptions
  );

  return session as UserSession | null;
}
