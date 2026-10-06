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
      guests,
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

    const MAX_QUANTITY = 4
    const qty = quantity ?? 1
    if (qty < 1 || qty > MAX_QUANTITY) {
      return NextResponse.json({ error: `Quantity must be between 1 and ${MAX_QUANTITY}` }, { status: 400 })
    }

    const guestList = Array.isArray(guests) ? guests : []
    if (guestList.length !== qty - 1) {
      return NextResponse.json({ error: 'Guest details are required for each additional attendee' }, { status: 400 })
    }
    for (const guest of guestList) {
      if (!guest?.firstName || !guest?.lastName || !guest?.email || !guest?.phone) {
        return NextResponse.json({ error: 'Missing required guest fields' }, { status: 400 })
      }
      if (!/^\d+$/.test(guest.phone)) {
        return NextResponse.json({ error: 'Guest phone must contain numbers only' }, { status: 400 })
      }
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
        quantity: qty,
        totalAmount: totalAmount ?? ticketOption.price * qty,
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
        guests: {
          create: guestList.map((g) => ({
            firstName: g.firstName,
            lastName: g.lastName,
            email: g.email,
            phone: g.phone,
            licenseType: g.licenseType ?? null,
            stateLicense: g.stateLicense ?? null,
          })),
        },
      },
    })

    const confirmationNumber = generateConfirmationNumber()

    return NextResponse.json({ ok: true, registrationId: registration.id, confirmationNumber })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
