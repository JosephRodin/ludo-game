import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { generateConfirmationNumber } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      seminarId,
      ticketOptionId,
      quantity,
      totalAmount,
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      state,
      zip,
      licenseType,
      stateLicense,
    } = body

    if (
      !seminarId ||
      !ticketOptionId ||
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !zip
    ) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!/^\d+$/.test(phone) || !/^\d+$/.test(zip)) {
      return NextResponse.json(
        { error: 'Phone and zip must contain numbers only' },
        { status: 400 }
      )
    }

    const seminar = await prisma.seminar.findUnique({ where: { id: seminarId } })
    if (!seminar) {
      return NextResponse.json({ error: 'Workshop not found' }, { status: 404 })
    }

    const ticketOption = await prisma.ticketOption.findUnique({ where: { id: ticketOptionId } })
    if (!ticketOption) {
      return NextResponse.json({ error: 'Ticket option not found' }, { status: 404 })
    }

    const registration = await prisma.registration.create({
      data: {
        seminarId,
        ticketOptionId,
        quantity: quantity ?? 1,
        totalAmount: totalAmount ?? ticketOption.price * (quantity ?? 1),
        firstName,
        lastName,
        email,
        phone,
        address,
        city,
        state,
        zip,
        licenseType: licenseType ?? null,
        stateLicense: stateLicense ?? null,
        paymentStatus: 'unpaid',
      },
    })

    const confirmationNumber = generateConfirmationNumber()

    return NextResponse.json({ ok: true, registrationId: registration.id, confirmationNumber })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
