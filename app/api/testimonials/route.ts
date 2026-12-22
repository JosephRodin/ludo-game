import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(testimonials)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { quote, name, title, active, sortOrder } = await req.json()
    if (!quote || !name) {
      return NextResponse.json({ error: 'Quote and name are required' }, { status: 400 })
    }

    const existing = await prisma.testimonial.findUnique({ where: { name } })
    if (existing) {
      return NextResponse.json({ error: 'A testimonial from this name already exists' }, { status: 400 })
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        quote,
        name,
        title: title || null,
        active: active ?? true,
        sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
      },
    })
    return NextResponse.json({ ok: true, testimonial })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
