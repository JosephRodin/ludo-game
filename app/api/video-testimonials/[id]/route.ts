import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { assertPlayableVideoUrl } from '@/lib/videoTestimonials'

interface Params {
  params: Promise<{ id: string }>
}

function revalidate() {
  revalidatePath('/')
  revalidatePath('/workshops')
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await req.json()
    const data: Record<string, unknown> = {}

    if ('title' in body) {
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      if (!title) return NextResponse.json({ error: 'A title is required.' }, { status: 400 })
      data.title = title
    }
    if ('videoUrl' in body) {
      try {
        data.videoUrl = assertPlayableVideoUrl(body.videoUrl)
      } catch (err) {
        return NextResponse.json({ error: (err as Error).message }, { status: 400 })
      }
    }
    if ('posterUrl' in body) data.posterUrl = body.posterUrl || null
    if ('active' in body) data.active = Boolean(body.active)
    if ('showOnHome' in body) data.showOnHome = Boolean(body.showOnHome)
    if ('showOnWorkshops' in body) data.showOnWorkshops = Boolean(body.showOnWorkshops)
    if ('sortOrder' in body) data.sortOrder = Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0

    const video = await prisma.videoTestimonial.update({ where: { id }, data })
    revalidate()
    return NextResponse.json({ ok: true, video })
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
    await prisma.videoTestimonial.delete({ where: { id } })
    revalidate()
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
