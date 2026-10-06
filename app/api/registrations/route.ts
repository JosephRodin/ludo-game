import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { generateConfirmationNumber } from '@/lib/utils'
import { createRegistration, RegistrationError } from '@/lib/registrations'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      seminarId,
      ticketOptionId,
      quantity,
      couponCode,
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

    // totalAmount and any discount are deliberately NOT read from the request:
    // the server recomputes the price from the ticket and the coupon.
    const { registration, pricing, couponCode: appliedCoupon } = await createRegistration(prisma, {
      seminarId,
      ticketOptionId,
      quantity: qty,
      couponCode,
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
      guests: guestList,
    })

    const confirmationNumber = generateConfirmationNumber()

    return NextResponse.json({
      ok: true,
      registrationId: registration.id,
      confirmationNumber,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      total: pricing.total,
      couponCode: appliedCoupon,
    })
  } catch (err) {
    if (err instanceof RegistrationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
