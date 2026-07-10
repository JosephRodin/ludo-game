import { NextRequest, NextResponse } from 'next/server'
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
    const { heroVideoUrl } = await req.json()
    const settings = await prisma.siteSettings.upsert({
      where: { id: 'singleton' },
      update: { heroVideoUrl: heroVideoUrl || null },
      create: { id: 'singleton', heroVideoUrl: heroVideoUrl || null },
    })
    return NextResponse.json(settings)
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
