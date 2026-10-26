import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { assertPlayableVideoUrl } from '@/lib/videoTestimonials'

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (!title) return NextResponse.json({ error: 'A title is required.' }, { status: 400 })

    let videoUrl: string
    try {
      videoUrl = assertPlayableVideoUrl(body.videoUrl)
    } catch (err) {
      return NextResponse.json({ error: (err as Error).message }, { status: 400 })
    }

    const last = await prisma.videoTestimonial.findFirst({ orderBy: { sortOrder: 'desc' } })
    const video = await prisma.videoTestimonial.create({
      data: {
        title,
        videoUrl,
        posterUrl: body.posterUrl || null,
        showOnHome: body.showOnHome !== false,
        showOnWorkshops: body.showOnWorkshops !== false,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
    })
    revalidatePath('/')
    revalidatePath('/workshops')
    return NextResponse.json({ ok: true, video })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
