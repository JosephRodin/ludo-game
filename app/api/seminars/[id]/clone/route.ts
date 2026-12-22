import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { slugify } from '@/lib/utils'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params

    const source = await prisma.seminar.findUnique({
      where: { id },
      include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
    })
    if (!source) {
      return NextResponse.json({ error: 'Workshop not found' }, { status: 404 })
    }

    const title = `${source.title} (Copy)`
    let slug = slugify(title)
    if (await prisma.seminar.findUnique({ where: { slug } })) {
      slug = `${slug}-${Date.now()}`
    }

    // A clone starts as a draft regardless of the source's status — it needs a
    // pass over the copied dates/details before it should go live.
    const seminar = await prisma.seminar.create({
      data: {
        title,
        slug,
        status: 'draft',
        level: source.level,
        category: source.category,
        location: source.location,
        instructorId: source.instructorId,
        coverImageUrl: source.coverImageUrl,
        videoUrl: source.videoUrl,
        datesJson: source.datesJson,
        aboutCourse: source.aboutCourse,
        schedule: source.schedule,
        whatToBring: source.whatToBring,
        whatToWear: source.whatToWear,
        cancellationPolicy: source.cancellationPolicy,
        ceInfo: source.ceInfo,
        organizer: source.organizer,
        externalRegistrationUrl: source.externalRegistrationUrl,
        classCategories: source.classCategories,
        customSectionsJson: source.customSectionsJson,
        galleryImagesJson: source.galleryImagesJson,
        priceFrom: source.priceFrom,
        priceTo: source.priceTo,
        ticketOptions: {
          create: source.ticketOptions.map((t) => ({
            name: t.name,
            description: t.description,
            price: t.price,
            seatsAvailable: t.seatsAvailable,
            sortOrder: t.sortOrder,
          })),
        },
      },
    })

    return NextResponse.json({ ok: true, seminar })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
