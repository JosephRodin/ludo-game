import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { slugify } from '@/lib/utils'

export async function GET() {
  const pages = await prisma.conditionPage.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(pages)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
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

    let slug = slugify(name)
    if (await prisma.conditionPage.findUnique({ where: { slug } })) {
      slug = `${slug}-${Date.now()}`
    }

    const page = await prisma.conditionPage.create({
      data: {
        name,
        slug,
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
