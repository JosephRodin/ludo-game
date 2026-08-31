import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { moveInstructorToPosition, resequenceInstructors } from '@/lib/instructorOrder'

interface Params {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const instructor = await prisma.instructor.findUnique({
    where: { id },
    include: {
      seminars: { orderBy: { createdAt: 'desc' }, include: { _count: { select: { registrations: true } } } },
      _count: { select: { seminars: true } },
    },
  })
  if (!instructor) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(instructor)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    const { name, photoUrl, bio, email, credentials, sortOrder } = await req.json()
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const before = await prisma.instructor.findUnique({ where: { id }, select: { sortOrder: true } })

    const instructor = await prisma.instructor.update({
      where: { id },
      data: {
        name,
        photoUrl: photoUrl || null,
        bio: bio || null,
        email: email || null,
        credentials: credentials || null,
      },
    })

    // Manually changing the display order reflows every other instructor
    // around the new position (see moveInstructorToPosition).
    const requestedPosition = Number(sortOrder)
    if (Number.isFinite(requestedPosition) && requestedPosition > 0 && requestedPosition !== before?.sortOrder) {
      await moveInstructorToPosition(id, requestedPosition)
    }

    return NextResponse.json({ ok: true, instructor })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    await prisma.instructor.delete({ where: { id } })
    await resequenceInstructors()
    return NextResponse.json({ ok: true })
  } catch (err: any) {
    if (err?.code === 'P2003') {
      return NextResponse.json(
        { error: 'This instructor still has workshops assigned. Reassign or remove those workshops first.' },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
