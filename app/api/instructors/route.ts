import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const instructors = await prisma.instructor.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { seminars: true } } },
  })
  return NextResponse.json(instructors)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { name, photoUrl, bio, email, credentials } = await req.json()
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const existing = await prisma.instructor.findUnique({ where: { name } })
    if (existing) {
      return NextResponse.json({ error: 'An instructor with this name already exists' }, { status: 400 })
    }

    const instructor = await prisma.instructor.create({
      data: {
        name,
        photoUrl: photoUrl || null,
        bio: bio || null,
        email: email || null,
        credentials: credentials || null,
      },
    })
    return NextResponse.json({ ok: true, instructor })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
