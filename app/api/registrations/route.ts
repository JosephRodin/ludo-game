import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { confirmationFromRegistrationId, isValidEmail } from '@/lib/utils'
import { createRegistration, RegistrationError } from '@/lib/registrations'
import { createCheckoutSession, markFreeAsPaid, markUnpaidAsFailed } from '@/lib/stripe'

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

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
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
      if (!isValidEmail(guest.email)) {
        return NextResponse.json({ error: 'Please enter a valid email address for each guest.' }, { status: 400 })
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

    const confirmationNumber = confirmationFromRegistrationId(registration.id)

    // With Stripe configured, a paid registration is completed on Stripe's
    // hosted page; the webhook / success page then marks it paid. Without
    // STRIPE_SECRET_KEY the old demo behaviour is kept (no payment taken).
    let checkoutUrl: string | null = null
    if (process.env.STRIPE_SECRET_KEY) {
      if (pricing.total <= 0) {
        await markFreeAsPaid(registration.id)
      } else if (pricing.total < 0.5) {
        // Below Stripe's minimum charge: release the seat and coupon.
        await markUnpaidAsFailed(registration.id)
        return NextResponse.json(
          { error: 'This total is below the minimum card payment. Please contact us to register.' },
          { status: 400 }
        )
      } else {
        try {
          const [seminar, ticket] = await Promise.all([
            prisma.seminar.findUniqueOrThrow({ where: { id: seminarId } }),
            prisma.ticketOption.findUniqueOrThrow({ where: { id: ticketOptionId } }),
          ])
          const session = await createCheckoutSession({
            registrationId: registration.id,
            amount: pricing.total,
            email,
            title: seminar.title,
            ticketName: ticket.name,
            quantity: qty,
            slug: seminar.slug,
            origin: req.nextUrl.origin,
          })
          await prisma.registration.update({
            where: { id: registration.id },
            data: { stripeSessionId: session.id },
          })
          checkoutUrl = session.url
        } catch (err) {
          console.error('Stripe checkout creation failed', err)
          await markUnpaidAsFailed(registration.id)
          if ((err as { code?: string })?.code === 'email_invalid') {
            return NextResponse.json(
              { error: 'Stripe could not accept that email address. Please check it and try again.' },
              { status: 400 }
            )
          }
          return NextResponse.json(
            { error: 'Payment service is unavailable right now. Please try again.' },
            { status: 502 }
          )
        }
      }
    }

    return NextResponse.json({
      ok: true,
      registrationId: registration.id,
      checkoutUrl,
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
