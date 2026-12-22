import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { sanitizeCustomSectionsJson } from '@/lib/customSections'
import { slugify, normalizeExternalUrl } from '@/lib/utils'

export async function GET() {
  const seminars = await prisma.seminar.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { registrations: true } }, ticketOptions: true, instructor: true },
  })
  return NextResponse.json(seminars)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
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
      organizer,
      externalRegistrationUrl,
      classCategories,
      customSectionsJson,
      galleryImagesJson,
      ticketOptions,
    } = body

    let externalUrl: string | null
    try {
      externalUrl = normalizeExternalUrl(externalRegistrationUrl)
    } catch (err) {
      return NextResponse.json({ error: (err as Error).message }, { status: 400 })
    }

    if (!title || !location || !instructorId) {
      return NextResponse.json({ error: 'Title, location, and instructor are required' }, { status: 400 })
    }

    if (status && !['draft', 'approved', 'published'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    // Generate unique slug
    let slug = slugify(title)
    const existing = await prisma.seminar.findUnique({ where: { slug } })
    if (existing) {
      slug = `${slug}-${Date.now()}`
    }

    // Compute price range from ticket options
    const prices = (ticketOptions ?? []).map((t: { price: number }) => t.price).filter(Boolean)
    const priceFrom = prices.length > 0 ? Math.min(...prices) : null
    const priceTo = prices.length > 0 ? Math.max(...prices) : null

    const seminar = await prisma.seminar.create({
      data: {
        title,
        slug,
        status: status ?? 'draft',
        level: level ?? null,
        category: category ?? null,
        location,
        instructorId,
        coverImageUrl: coverImageUrl || null,
        videoUrl: videoUrl || null,
        datesJson: datesJson ?? '[]',
        aboutCourse: aboutCourse ?? null,
        schedule: schedule ?? null,
        whatToBring: whatToBring ?? null,
        whatToWear: whatToWear ?? null,
        cancellationPolicy: cancellationPolicy ?? null,
        ceInfo: ceInfo ?? null,
        organizer: organizer || null,
        externalRegistrationUrl: externalUrl,
        classCategories: classCategories || null,
        customSectionsJson: sanitizeCustomSectionsJson(customSectionsJson),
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
