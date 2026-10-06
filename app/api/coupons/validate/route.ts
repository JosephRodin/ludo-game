import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { evaluateCoupon, findCouponByCode } from '@/lib/coupons'

// Public "Apply" endpoint for the registration form. The price is computed
// from the ticket in the database; nothing price-related is read from the
// request. The registration route re-validates at submit.
export async function POST(req: NextRequest) {
  try {
    const { code, seminarId, ticketOptionId, quantity } = await req.json()
    const qty = Number(quantity ?? 1)
    if (!code || !seminarId || !ticketOptionId || !Number.isInteger(qty) || qty < 1 || qty > 4) {
      return NextResponse.json({ error: 'Missing or invalid fields' }, { status: 400 })
    }
    const ticket = await prisma.ticketOption.findUnique({ where: { id: ticketOptionId } })
    if (!ticket || ticket.seminarId !== seminarId) {
      return NextResponse.json({ error: 'Ticket option not found' }, { status: 404 })
    }
    const coupon = await findCouponByCode(prisma, code)
    const result = evaluateCoupon(coupon, {
      seminarId,
      ticketOptionId,
      unitPrice: ticket.price,
      quantity: qty,
    })
    if (!result.ok) {
      return NextResponse.json({ valid: false, code: result.code, error: result.message }, { status: 200 })
    }
    return NextResponse.json({
      valid: true,
      code: result.coupon.code,
      discountType: result.coupon.discountType,
      value: result.coupon.value,
      subtotal: result.pricing.subtotal,
      discount: result.pricing.discount,
      total: result.pricing.total,
    })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
