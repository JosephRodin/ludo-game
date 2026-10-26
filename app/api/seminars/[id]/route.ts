import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { sanitizeCustomSectionsJson } from '@/lib/customSections'
import { syncTicketOptions, TicketRemovalError } from '@/lib/ticketOptions'
import { normalizeExternalUrl } from '@/lib/utils'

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

    if (!['draft', 'approved', 'published'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const prices = (ticketOptions ?? []).map((t: { price: number }) => t.price).filter(Boolean)
    const priceFrom = prices.length > 0 ? Math.min(...prices) : null
    const priceTo = prices.length > 0 ? Math.max(...prices) : null

    // Ticket options are updated in place (matched by id), never recreated:
    // registrations and coupon restrictions point at their ids.
    const seminar = await prisma.$transaction(async (tx) => {
      const updated = await tx.seminar.update({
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
          organizer: organizer || null,
          externalRegistrationUrl: externalUrl,
          classCategories: classCategories || null,
          customSectionsJson: sanitizeCustomSectionsJson(customSectionsJson),
          galleryImagesJson: galleryImagesJson ?? '[]',
          priceFrom,
          priceTo,
        },
      })
      await syncTicketOptions(tx, id, ticketOptions ?? [])
      return updated
    })

    return NextResponse.json({ ok: true, seminar })
  } catch (err) {
    if (err instanceof TicketRemovalError) {
      return NextResponse.json({ error: err.message }, { status: 409 })
    }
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
