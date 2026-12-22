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
    const { firstName, lastName, email, phone, licenseType, stateLicense } = await req.json()

    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    if (!/^\d+$/.test(phone)) {
      return NextResponse.json({ error: 'Phone must contain numbers only' }, { status: 400 })
    }

    const guest = await prisma.guest.update({
      where: { id },
      data: {
        firstName,
        lastName,
        email,
        phone,
        licenseType: licenseType || null,
        stateLicense: stateLicense || null,
      },
    })

    return NextResponse.json({ ok: true, guest })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
