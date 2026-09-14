import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const page = await prisma.conditionPage.findUnique({ where: { id } })
  if (!page) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(page)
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
      description,
      imageUrl,
      sortOrder,
      section1Title,
      section1Body,
      section2Title,
      section2Body,
      section3Title,
      section3Body,
      section4Title,
      section4Body,
    } = body

    if (!name || !description) {
      return NextResponse.json({ error: 'Name and description are required' }, { status: 400 })
    }

    const page = await prisma.conditionPage.update({
      where: { id },
      data: {
        name,
        description,
        imageUrl: imageUrl || null,
        sortOrder: sortOrder ?? 0,
        section1Title: section1Title || null,
        section1Body: section1Body || null,
        section2Title: section2Title || null,
        section2Body: section2Body || null,
        section3Title: section3Title || null,
        section3Body: section3Body || null,
        section4Title: section4Title || null,
        section4Body: section4Body || null,
      },
    })

    return NextResponse.json({ ok: true, page })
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
    await prisma.conditionPage.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
