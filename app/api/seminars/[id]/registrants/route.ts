import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const registrations = await prisma.registration.findMany({
    where: { seminarId: id },
    include: { ticketOption: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(registrations)
}
