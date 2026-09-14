import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await req.json().catch(() => ({}))

    const source = await prisma.seminar.findUnique({
      where: { id },
      include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
    })
    if (!source) {
      return NextResponse.json({ error: 'Workshop not found' }, { status: 404 })
    }

    let name = (body.name as string | undefined)?.trim() || source.title
    if (await prisma.seminarTemplate.findUnique({ where: { name } })) {
      name = `${name} (${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})`
    }

    const template = await prisma.seminarTemplate.create({
      data: {
        name,
        level: source.level,
        category: source.category,
        location: source.location,
        coverImageUrl: source.coverImageUrl,
        videoUrl: source.videoUrl,
        aboutCourse: source.aboutCourse,
        schedule: source.schedule,
        whatToBring: source.whatToBring,
        whatToWear: source.whatToWear,
        cancellationPolicy: source.cancellationPolicy,
        ceInfo: source.ceInfo,
        galleryImagesJson: source.galleryImagesJson,
        ticketOptionsJson: JSON.stringify(
          source.ticketOptions.map((t) => ({
            name: t.name,
            description: t.description,
            price: t.price,
            seatsAvailable: t.seatsAvailable,
          }))
        ),
      },
    })

    return NextResponse.json({ ok: true, template })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
