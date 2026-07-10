import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    const { paymentStatus } = await req.json()

    if (!['unpaid', 'paid', 'refunded'].includes(paymentStatus)) {
      return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 })
    }

    const registration = await prisma.registration.update({
      where: { id },
      data: { paymentStatus },
    })

    return NextResponse.json({ ok: true, registration })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
