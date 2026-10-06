// Coupon rules: lookup, validation and money math. Shared by the public
// "Apply" endpoint, the registration route and the admin dashboard so the
// price a visitor sees and the price that gets stored always come from one
// place. Nothing here trusts a price from the browser.

import type { Prisma, PrismaClient } from '@prisma/client'

export type DiscountType = 'fixed' | 'percent'

export interface CouponRecord {
  id: string
  code: string
  discountType: string
  value: number
  seminarIds: string[]
  ticketOptionIds: string[]
  startsAt: Date | null
  expiresAt: Date | null
  maxUses: number | null
  usesCount: number
  active: boolean
}

export interface PriceContext {
  seminarId: string
  ticketOptionId: string
  unitPrice: number
  quantity: number
  now?: Date
}

export type CouponErrorCode =
  | 'invalid'
  | 'inactive'
  | 'not_started'
  | 'expired'
  | 'wrong_workshop'
  | 'wrong_option'
  | 'limit_reached'

export const COUPON_ERROR_MESSAGES: Record<CouponErrorCode, string> = {
  invalid: 'That coupon code is not valid.',
  inactive: 'That coupon code is not valid.',
  not_started: 'That coupon code is not active yet.',
  expired: 'That coupon code has expired.',
  wrong_workshop: 'That coupon code is not valid for this workshop.',
  wrong_option: 'That coupon code is not valid for the selected ticket option.',
  limit_reached: 'That coupon code has reached its usage limit.',
}

export interface CouponPricing {
  subtotal: number
  discount: number
  total: number
}

export type CouponResult =
  | { ok: true; coupon: CouponRecord; pricing: CouponPricing }
  | { ok: false; code: CouponErrorCode; message: string }

export function normalizeCouponCode(code: unknown): string {
  return typeof code === 'string' ? code.trim().toUpperCase() : ''
}

// Work in whole cents to avoid floating-point drift.
const toCents = (n: number) => Math.round(n * 100)
const fromCents = (c: number) => c / 100

// Fixed coupons take `value` off every ticket; percent coupons take that
// percentage off the whole order. The discount never exceeds the subtotal, so
// the total can't go below $0.
export function computePricing(
  discountType: string,
  value: number,
  unitPrice: number,
  quantity: number
): CouponPricing {
  const subtotalC = toCents(unitPrice) * quantity
  let discountC = 0
  if (discountType === 'percent') {
    discountC = Math.round((subtotalC * value) / 100)
  } else {
    discountC = toCents(value) * quantity
  }
  discountC = Math.max(0, Math.min(discountC, subtotalC))
  return {
    subtotal: fromCents(subtotalC),
    discount: fromCents(discountC),
    total: fromCents(subtotalC - discountC),
  }
}

export function noDiscount(unitPrice: number, quantity: number): CouponPricing {
  return computePricing('fixed', 0, unitPrice, quantity)
}

// Pure check of a coupon record against a purchase. `coupon` is null when no
// record matched the code.
export function evaluateCoupon(coupon: CouponRecord | null, ctx: PriceContext): CouponResult {
  const fail = (code: CouponErrorCode): CouponResult => ({
    ok: false,
    code,
    message: COUPON_ERROR_MESSAGES[code],
  })
  if (!coupon) return fail('invalid')
  if (!coupon.active) return fail('inactive')
  const now = ctx.now ?? new Date()
  if (coupon.startsAt && now < coupon.startsAt) return fail('not_started')
  if (coupon.expiresAt && now > coupon.expiresAt) return fail('expired')
  if (coupon.seminarIds.length > 0 && !coupon.seminarIds.includes(ctx.seminarId)) {
    return fail('wrong_workshop')
  }
  if (coupon.ticketOptionIds.length > 0 && !coupon.ticketOptionIds.includes(ctx.ticketOptionId)) {
    return fail('wrong_option')
  }
  if (coupon.maxUses !== null && coupon.usesCount >= coupon.maxUses) return fail('limit_reached')
  return {
    ok: true,
    coupon,
    pricing: computePricing(coupon.discountType, coupon.value, ctx.unitPrice, ctx.quantity),
  }
}

type Db = PrismaClient | Prisma.TransactionClient

export async function findCouponByCode(db: Db, code: unknown): Promise<CouponRecord | null> {
  const normalized = normalizeCouponCode(code)
  if (!normalized) return null
  return db.coupon.findUnique({ where: { code: normalized } })
}

// Atomically take one use. The conditional UPDATE is what stops simultaneous
// submits from exceeding maxUses: only one of them can satisfy the WHERE.
export async function claimCouponUse(db: Db, couponId: string): Promise<boolean> {
  const count = await db.$executeRaw`
    UPDATE "Coupon"
    SET "usesCount" = "usesCount" + 1
    WHERE "id" = ${couponId}
      AND "active" = true
      AND ("maxUses" IS NULL OR "usesCount" < "maxUses")`
  return count === 1
}

export async function releaseCouponUse(db: Db, couponId: string): Promise<void> {
  await db.$executeRaw`
    UPDATE "Coupon"
    SET "usesCount" = GREATEST("usesCount" - 1, 0)
    WHERE "id" = ${couponId}`
}

// A failed/refunded payment gives the use back; moving the registration back
// to unpaid/paid takes it again (and fails if the limit has since been hit).
export async function syncRedemptionWithPaymentStatus(
  db: Db,
  registrationId: string,
  paymentStatus: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  const redemption = await db.couponRedemption.findUnique({ where: { registrationId } })
  if (!redemption) return { ok: true }
  const shouldRelease = paymentStatus === 'failed' || paymentStatus === 'refunded'
  if (shouldRelease && !redemption.releasedAt) {
    await releaseCouponUse(db, redemption.couponId)
    await db.couponRedemption.update({
      where: { id: redemption.id },
      data: { releasedAt: new Date() },
    })
  } else if (!shouldRelease && redemption.releasedAt) {
    const claimed = await claimCouponUse(db, redemption.couponId)
    if (!claimed) {
      return {
        ok: false,
        message: 'This registration\'s coupon has reached its usage limit, so it cannot be re-activated.',
      }
    }
    await db.couponRedemption.update({
      where: { id: redemption.id },
      data: { releasedAt: null },
    })
  }
  return { ok: true }
}
