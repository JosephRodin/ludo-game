import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const seminar = await prisma.seminar.findUnique({
    where: { id },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } }, instructor: true },
  })
  if (!seminar) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(seminar)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await req.json()
    const {
      title,
      status,
      level,
      category,
      location,
      instructorId,
      coverImageUrl,
      videoUrl,
      datesJson,
      aboutCourse,
      schedule,
      whatToBring,
      whatToWear,
      cancellationPolicy,
      ceInfo,
      galleryImagesJson,
      ticketOptions,
    } = body

    if (!['draft', 'approved', 'published'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const prices = (ticketOptions ?? []).map((t: { price: number }) => t.price).filter(Boolean)
    const priceFrom = prices.length > 0 ? Math.min(...prices) : null
    const priceTo = prices.length > 0 ? Math.max(...prices) : null

    // Delete existing ticket options and recreate
    await prisma.ticketOption.deleteMany({ where: { seminarId: id } })

    const seminar = await prisma.seminar.update({
      where: { id },
      data: {
        title,
        status,
        level: level ?? null,
        category: category ?? null,
        location,
        instructorId: instructorId || null,
        coverImageUrl: coverImageUrl || null,
        videoUrl: videoUrl || null,
        datesJson: datesJson ?? '[]',
        aboutCourse: aboutCourse ?? null,
        schedule: schedule ?? null,
        whatToBring: whatToBring ?? null,
        whatToWear: whatToWear ?? null,
        cancellationPolicy: cancellationPolicy ?? null,
        ceInfo: ceInfo ?? null,
        galleryImagesJson: galleryImagesJson ?? '[]',
        priceFrom,
        priceTo,
        ticketOptions: {
          create: (ticketOptions ?? []).map(
            (t: { name: string; description?: string; price: number; seatsAvailable?: number }, i: number) => ({
              name: t.name,
              description: t.description ?? null,
              price: Number(t.price),
              seatsAvailable: t.seatsAvailable ? Number(t.seatsAvailable) : null,
              sortOrder: i,
            })
          ),
        },
      },
    })

    return NextResponse.json({ ok: true, seminar })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    await prisma.seminar.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
