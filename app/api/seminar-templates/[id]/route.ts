import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const template = await prisma.seminarTemplate.findUnique({ where: { id } })
  if (!template) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(template)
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
      name,
      level,
      category,
      location,
      coverImageUrl,
      videoUrl,
      aboutCourse,
      schedule,
      whatToBring,
      whatToWear,
      cancellationPolicy,
      ceInfo,
      galleryImagesJson,
      ticketOptionsJson,
    } = body

    if (!name) {
      return NextResponse.json({ error: 'Template name is required' }, { status: 400 })
    }

    const existing = await prisma.seminarTemplate.findUnique({ where: { name } })
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: 'A template with this name already exists' }, { status: 400 })
    }

    const template = await prisma.seminarTemplate.update({
      where: { id },
      data: {
        name,
        level: level || null,
        category: category || null,
        location: location || null,
        coverImageUrl: coverImageUrl || null,
        videoUrl: videoUrl || null,
        aboutCourse: aboutCourse || null,
        schedule: schedule || null,
        whatToBring: whatToBring || null,
        whatToWear: whatToWear || null,
        cancellationPolicy: cancellationPolicy || null,
        ceInfo: ceInfo || null,
        galleryImagesJson: galleryImagesJson ?? '[]',
        ticketOptionsJson: ticketOptionsJson ?? '[]',
      },
    })

    return NextResponse.json({ ok: true, template })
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
    await prisma.seminarTemplate.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
