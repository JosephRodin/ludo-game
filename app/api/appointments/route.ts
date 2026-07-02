import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const appointments = await prisma.appointmentRequest.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(appointments)
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { firstName, lastName, email, phone, serviceRequested, preferredDate, preferredTime, notes } = await req.json()
    if (!firstName || !lastName || !email || !phone || !serviceRequested) {
      return NextResponse.json({ error: 'First name, last name, email, phone, and service are required' }, { status: 400 })
    }
    await prisma.appointmentRequest.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        serviceRequested,
        preferredDate: preferredDate ?? null,
        preferredTime: preferredTime ?? null,
        notes: notes ?? null,
      },
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
