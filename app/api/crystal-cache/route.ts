import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { CRYSTALS_TAG } from '../../../lib/catalogue-cache'
import { checkSub1, checkSuperUser } from '../../../lib/helpers/checkUser'
import { getSessionApp } from '../../../lib/session-app'

/** Drops the cached directory and crystal pages. The crystal forms call it after a save. */
export async function POST() {
  const user = await getSessionApp()
  if (!user) return NextResponse.json({ error: 'You need to sign in.' }, { status: 401 })
  if (!checkSuperUser(user) && !checkSub1(user)) {
    return NextResponse.json({ error: 'You do not have access.' }, { status: 403 })
  }
  revalidateTag(CRYSTALS_TAG)
  revalidatePath('/crystals', 'layout')
  return NextResponse.json({ ok: true })
}
