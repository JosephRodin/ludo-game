// Creates a registration, computing the price on the server and recording any
// coupon redemption in the same transaction as the registration itself.

import type { PrismaClient } from '@prisma/client'
import {
  claimCouponUse,
  COUPON_ERROR_MESSAGES,
  computePricing,
  evaluateCoupon,
  findCouponByCode,
  noDiscount,
  type CouponErrorCode,
} from '@/lib/coupons'

export interface GuestInput {
  firstName: string
  lastName: string
  email: string
  phone: string
  licenseType?: string | null
  stateLicense?: string | null
}

export interface RegistrationInput {
  seminarId: string
  ticketOptionId: string
  quantity: number
  couponCode?: string | null
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zip: string
  licenseType?: string | null
  stateLicense?: string | null
  guests: GuestInput[]
}

export interface ChargeRequest {
  amount: number
  email: string
}

// The payment step. Demo mode has no processor, so the default always
// succeeds. A real processor goes here: if it returns ok:false (or throws),
// the transaction rolls back, so no registration, redemption or coupon use
// is recorded for a payment that didn't succeed.
export type ChargeFn = (req: ChargeRequest) => Promise<{ ok: true } | { ok: false; message: string }>

export const demoCharge: ChargeFn = async () => ({ ok: true })

export class RegistrationError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: CouponErrorCode | 'payment_failed' | 'not_found'
  ) {
    super(message)
  }
}

export async function createRegistration(
  prisma: PrismaClient,
  input: RegistrationInput,
  charge: ChargeFn = demoCharge
) {
  const { seminarId, ticketOptionId, quantity } = input

  const seminar = await prisma.seminar.findUnique({ where: { id: seminarId } })
  if (!seminar) throw new RegistrationError('Workshop not found', 404, 'not_found')
  const ticket = await prisma.ticketOption.findUnique({ where: { id: ticketOptionId } })
  if (!ticket || ticket.seminarId !== seminarId) {
    throw new RegistrationError('Ticket option not found', 404, 'not_found')
  }

  return prisma.$transaction(async (tx) => {
    // The price always comes from the database, never from the request.
    let pricing = noDiscount(ticket.price, quantity)
    let couponId: string | null = null
    let couponCode: string | null = null

    const submittedCode = typeof input.couponCode === 'string' ? input.couponCode.trim() : ''
    if (submittedCode) {
      const coupon = await findCouponByCode(tx, submittedCode)
      const result = evaluateCoupon(coupon, {
        seminarId,
        ticketOptionId,
        unitPrice: ticket.price,
        quantity,
      })
      if (!result.ok) throw new RegistrationError(result.message, 400, result.code)
      pricing = computePricing(result.coupon.discountType, result.coupon.value, ticket.price, quantity)
      const claimed = await claimCouponUse(tx, result.coupon.id)
      if (!claimed) {
        throw new RegistrationError(COUPON_ERROR_MESSAGES.limit_reached, 400, 'limit_reached')
      }
      couponId = result.coupon.id
      couponCode = result.coupon.code
    }

    const registration = await tx.registration.create({
      data: {
        seminarId,
        ticketOptionId,
        quantity,
        totalAmount: pricing.total,
        subtotalAmount: pricing.subtotal,
        discountAmount: pricing.discount,
        couponCode,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        address: input.address,
        city: input.city,
        state: input.state,
        zip: input.zip,
        licenseType: input.licenseType ?? null,
        stateLicense: input.stateLicense ?? null,
        paymentStatus: 'unpaid',
        guests: {
          create: input.guests.map((g) => ({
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

    // Payment happens before the redemption is committed. A failure throws
    // and rolls the whole transaction back.
    const paid = await charge({ amount: pricing.total, email: input.email })
    if (!paid.ok) throw new RegistrationError(paid.message, 402, 'payment_failed')

    if (couponId) {
      await tx.couponRedemption.create({
        data: {
          couponId,
          registrationId: registration.id,
          name: `${input.firstName} ${input.lastName}`,
          email: input.email,
          seminarId,
          seminarTitle: seminar.title,
          ticketOptionId,
          ticketOptionName: ticket.name,
          quantity,
          originalPrice: pricing.subtotal,
          discountAmount: pricing.discount,
          finalPrice: pricing.total,
        },
      })
    }

    return { registration, pricing, couponCode }
  })
}
