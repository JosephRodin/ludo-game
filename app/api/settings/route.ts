import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const settings = await prisma.siteSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: { id: 'singleton' },
  })
  return NextResponse.json(settings)
}

export async function PUT(req: NextRequest) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    // Only touch the fields that were sent, so saving one setting never clears another.
    const data: { heroVideoUrl?: string | null; heroImageUrl?: string | null } = {}
    if ('heroVideoUrl' in body) data.heroVideoUrl = body.heroVideoUrl || null
    if ('heroImageUrl' in body) data.heroImageUrl = body.heroImageUrl || null

    const settings = await prisma.siteSettings.upsert({
      where: { id: 'singleton' },
      update: data,
      create: { id: 'singleton', ...data },
    })
    revalidatePath('/')
    revalidatePath('/workshops')
    return NextResponse.json(settings)
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
