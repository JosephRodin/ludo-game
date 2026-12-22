import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import {
  computePricing,
  evaluateCoupon,
  findCouponByCode,
  syncRedemptionWithPaymentStatus,
  type CouponRecord,
} from '@/lib/coupons'
import { createRegistration, RegistrationError, type RegistrationInput } from '@/lib/registrations'
import { POST as registrationsPOST } from '@/app/api/registrations/route'
import { POST as validatePOST } from '@/app/api/coupons/validate/route'

// ---------------------------------------------------------------- pure rules

const baseCoupon: CouponRecord = {
  id: 'c1',
  code: 'UB100',
  discountType: 'fixed',
  value: 100,
  seminarIds: ['sem1'],
  ticketOptionIds: ['tix4'],
  startsAt: null,
  expiresAt: null,
  maxUses: null,
  usesCount: 0,
  active: true,
}
const ctx = { seminarId: 'sem1', ticketOptionId: 'tix4', unitPrice: 695, quantity: 1 }

describe('evaluateCoupon (rules)', () => {
  it('accepts a valid code', () => {
    const r = evaluateCoupon(baseCoupon, ctx)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.pricing).toEqual({ subtotal: 695, discount: 100, total: 595 })
  })
  it('rejects an unknown code', () => {
    const r = evaluateCoupon(null, ctx)
    expect(r).toMatchObject({ ok: false, code: 'invalid' })
  })
  it('rejects an inactive coupon', () => {
    expect(evaluateCoupon({ ...baseCoupon, active: false }, ctx)).toMatchObject({ ok: false, code: 'inactive' })
  })
  it('rejects an expired coupon', () => {
    const r = evaluateCoupon({ ...baseCoupon, expiresAt: new Date('2020-01-01') }, ctx)
    expect(r).toMatchObject({ ok: false, code: 'expired' })
  })
  it('rejects a coupon that has not started', () => {
    const r = evaluateCoupon({ ...baseCoupon, startsAt: new Date('2999-01-01') }, ctx)
    expect(r).toMatchObject({ ok: false, code: 'not_started' })
  })
  it('rejects the wrong workshop', () => {
    expect(evaluateCoupon(baseCoupon, { ...ctx, seminarId: 'other' })).toMatchObject({ ok: false, code: 'wrong_workshop' })
  })
  it('rejects the wrong ticket option', () => {
    expect(evaluateCoupon(baseCoupon, { ...ctx, ticketOptionId: 'tix2' })).toMatchObject({ ok: false, code: 'wrong_option' })
  })
  it('rejects a coupon at its usage limit', () => {
    const r = evaluateCoupon({ ...baseCoupon, maxUses: 5, usesCount: 5 }, ctx)
    expect(r).toMatchObject({ ok: false, code: 'limit_reached' })
  })
  it('allows a coupon below its usage limit', () => {
    expect(evaluateCoupon({ ...baseCoupon, maxUses: 5, usesCount: 4 }, ctx).ok).toBe(true)
  })
  it('treats empty restriction lists as "any"', () => {
    const open = { ...baseCoupon, seminarIds: [], ticketOptionIds: [] }
    expect(evaluateCoupon(open, { ...ctx, seminarId: 'x', ticketOptionId: 'y' }).ok).toBe(true)
  })
})

describe('computePricing (math)', () => {
  it('fixed: takes the amount off every ticket', () => {
    expect(computePricing('fixed', 40, 375, 1)).toEqual({ subtotal: 375, discount: 40, total: 335 })
    expect(computePricing('fixed', 40, 375, 3)).toEqual({ subtotal: 1125, discount: 120, total: 1005 })
  })
  it('percent: takes the percentage off the order', () => {
    expect(computePricing('percent', 10, 375, 2)).toEqual({ subtotal: 750, discount: 75, total: 675 })
  })
  it('percent: rounds to the cent', () => {
    const p = computePricing('percent', 15, 72.5, 1)
    expect(p).toEqual({ subtotal: 72.5, discount: 10.88, total: 61.62 })
  })
  it('never goes below $0', () => {
    expect(computePricing('fixed', 500, 375, 1)).toEqual({ subtotal: 375, discount: 375, total: 0 })
    expect(computePricing('percent', 100, 375, 1).total).toBe(0)
    expect(computePricing('percent', 250, 375, 1).total).toBe(0)
  })
  it('has no floating-point drift', () => {
    expect(computePricing('fixed', 0.1, 0.3, 1).total).toBe(0.2)
  })
})

// ------------------------------------------------------------ database tests

const DAY = 24 * 60 * 60 * 1000
let seminarId = ''
let otherSeminarId = ''
let twoDayId = ''
let fourDayId = ''
let otherTicketId = ''

// Each test starts from an empty coupon/registration state; the workshops
// are created once in beforeAll (every round trip to the remote DB is slow).
async function resetState() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "CouponRedemption", "Coupon", "Guest", "Registration" CASCADE'
  )
}

async function wipeAll() {
  await resetState()
  await prisma.ticketOption.deleteMany()
  await prisma.seminar.deleteMany()
}

function reg(over: Partial<RegistrationInput> = {}): RegistrationInput {
  return {
    seminarId,
    ticketOptionId: fourDayId,
    quantity: 1,
    couponCode: null,
    firstName: 'Test',
    lastName: 'Person',
    email: 'test@example.com',
    phone: '5550000000',
    address: '1 Main St',
    city: 'Seattle',
    state: 'WA',
    zip: '98101',
    guests: [],
    ...over,
  }
}

async function makeCoupon(over: Record<string, unknown> = {}) {
  return prisma.coupon.create({
    data: {
      code: 'UB100',
      discountType: 'fixed',
      value: 100,
      seminarIds: [seminarId],
      ticketOptionIds: [fourDayId],
      ...over,
    } as never,
  })
}

describe('with database', () => {
beforeAll(async () => {
  await wipeAll()
  const s = await prisma.seminar.create({
    data: {
      title: 'Somatic Foundations',
      slug: 'somatic-test',
      status: 'published',
      location: 'Seattle',
      ticketOptions: {
        create: [
          { name: '4 Day', price: 695, sortOrder: 0 },
          { name: '2 Days', price: 375, sortOrder: 1 },
        ],
      },
    },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
  })
  seminarId = s.id
  fourDayId = s.ticketOptions[0].id
  twoDayId = s.ticketOptions[1].id
  const o = await prisma.seminar.create({
    data: {
      title: 'Other workshop',
      slug: 'other-test',
      status: 'published',
      location: 'Seattle',
      ticketOptions: { create: [{ name: 'Only', price: 100, sortOrder: 0 }] },
    },
    include: { ticketOptions: true },
  })
  otherSeminarId = o.id
  otherTicketId = o.ticketOptions[0].id
})

beforeEach(resetState)

afterAll(async () => {
  await wipeAll()
  await prisma.$disconnect()
})

describe('code lookup', () => {
  it('is case-insensitive (UB100 / ub100 / " Ub100 ")', async () => {
    await makeCoupon()
    for (const typed of ['UB100', 'ub100', ' Ub100 ']) {
      const c = await findCouponByCode(prisma, typed)
      expect(c?.code).toBe('UB100')
    }
  })
  it('returns null for an unknown code', async () => {
    expect(await findCouponByCode(prisma, 'NOPE')).toBeNull()
  })
})

describe('createRegistration with coupons', () => {
  it('applies a valid coupon and records one redemption', async () => {
    const c = await makeCoupon()
    const { registration, pricing } = await createRegistration(prisma, reg({ couponCode: 'ub100' }))
    expect(pricing).toEqual({ subtotal: 695, discount: 100, total: 595 })
    expect(registration.totalAmount).toBe(595)
    expect(registration.couponCode).toBe('UB100')
    expect(registration.discountAmount).toBe(100)
    const red = await prisma.couponRedemption.findMany()
    expect(red).toHaveLength(1)
    expect(red[0]).toMatchObject({
      couponId: c.id,
      registrationId: registration.id,
      email: 'test@example.com',
      originalPrice: 695,
      discountAmount: 100,
      finalPrice: 595,
    })
    expect((await prisma.coupon.findUniqueOrThrow({ where: { id: c.id } })).usesCount).toBe(1)
  })

  it('charges full price and records nothing when no coupon is given', async () => {
    await makeCoupon()
    const { registration } = await createRegistration(prisma, reg())
    expect(registration.totalAmount).toBe(695)
    expect(await prisma.couponRedemption.count()).toBe(0)
  })

  it.each([
    ['unknown code', {}, 'invalid', 'NOPE'],
    ['inactive coupon', { active: false }, 'inactive', 'UB100'],
    ['expired coupon', { expiresAt: new Date(Date.now() - DAY) }, 'expired', 'UB100'],
  ])('rejects %s and records nothing', async (_name, over, errCode, code) => {
    await makeCoupon(over)
    await expect(createRegistration(prisma, reg({ couponCode: code }))).rejects.toMatchObject({ code: errCode })
    expect(await prisma.registration.count()).toBe(0)
    expect(await prisma.couponRedemption.count()).toBe(0)
  })

  it('rejects a coupon used on the wrong ticket option', async () => {
    await makeCoupon()
    await expect(
      createRegistration(prisma, reg({ ticketOptionId: twoDayId, couponCode: 'UB100' }))
    ).rejects.toMatchObject({ code: 'wrong_option' })
  })

  it('rejects a coupon used for the wrong workshop', async () => {
    await makeCoupon()
    await expect(
      createRegistration(prisma, reg({ seminarId: otherSeminarId, ticketOptionId: otherTicketId, couponCode: 'UB100' }))
    ).rejects.toMatchObject({ code: 'wrong_workshop' })
  })

  it('rejects a ticket option that belongs to a different workshop', async () => {
    await expect(
      createRegistration(prisma, reg({ seminarId: otherSeminarId, ticketOptionId: fourDayId }))
    ).rejects.toBeInstanceOf(RegistrationError)
  })

  it('stops at the usage limit', async () => {
    await makeCoupon({ maxUses: 2 })
    await createRegistration(prisma, reg({ email: 'a@example.com', couponCode: 'UB100' }))
    await createRegistration(prisma, reg({ email: 'b@example.com', couponCode: 'UB100' }))
    await expect(
      createRegistration(prisma, reg({ email: 'c@example.com', couponCode: 'UB100' }))
    ).rejects.toMatchObject({ code: 'limit_reached' })
    expect(await prisma.registration.count()).toBe(2)
  })

  it('cannot exceed the limit under simultaneous submits', async () => {
    const c = await makeCoupon({ maxUses: 3 })
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, (_, i) =>
        createRegistration(prisma, reg({ email: `p${i}@example.com`, couponCode: 'UB100' }))
      )
    )
    const ok = results.filter((r) => r.status === 'fulfilled').length
    expect(ok).toBe(3)
    expect(await prisma.couponRedemption.count()).toBe(3)
    expect(await prisma.registration.count()).toBe(3)
    expect((await prisma.coupon.findUniqueOrThrow({ where: { id: c.id } })).usesCount).toBe(3)
  })

  it('floors the total at $0 for a coupon bigger than the ticket', async () => {
    await makeCoupon({ value: 5000 })
    const { registration } = await createRegistration(prisma, reg({ couponCode: 'UB100' }))
    expect(registration.totalAmount).toBe(0)
    expect(registration.discountAmount).toBe(695)
  })

  it('applies percent coupons across multiple attendees', async () => {
    await makeCoupon({ code: 'TEN', discountType: 'percent', value: 10, ticketOptionIds: [], seminarIds: [] })
    const guest = { firstName: 'G', lastName: 'Guest', email: 'g@example.com', phone: '5551112222' }
    const { registration } = await createRegistration(
      prisma,
      reg({ quantity: 2, guests: [guest], couponCode: 'TEN' })
    )
    expect(registration.subtotalAmount).toBe(1390)
    expect(registration.totalAmount).toBe(1251)
  })

  it('records NO redemption and uses NO coupon count when payment fails', async () => {
    const c = await makeCoupon()
    await expect(
      createRegistration(prisma, reg({ couponCode: 'UB100' }), async () => ({ ok: false, message: 'Card declined' }))
    ).rejects.toMatchObject({ code: 'payment_failed' })
    expect(await prisma.registration.count()).toBe(0)
    expect(await prisma.couponRedemption.count()).toBe(0)
    expect((await prisma.coupon.findUniqueOrThrow({ where: { id: c.id } })).usesCount).toBe(0)
  })

  it('charges the server-computed amount', async () => {
    await makeCoupon()
    let charged = -1
    await createRegistration(prisma, reg({ couponCode: 'UB100' }), async ({ amount }) => {
      charged = amount
      return { ok: true }
    })
    expect(charged).toBe(595)
  })
})

describe('registration API route', () => {
  const post = (body: Record<string, unknown>) =>
    registrationsPOST(
      new NextRequest('http://localhost/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    )

  const payload = () => ({
    seminarId,
    ticketOptionId: fourDayId,
    quantity: 1,
    firstName: 'Test',
    lastName: 'Person',
    email: 'test@example.com',
    phone: '5550000000',
    address: '1 Main St',
    city: 'Seattle',
    state: 'WA',
    zip: '98101',
    guests: [],
  })

  it('ignores a tampered price/discount sent from the browser', async () => {
    await makeCoupon()
    const res = await post({
      ...payload(),
      couponCode: 'UB100',
      totalAmount: 1,
      discount: 9999,
      discountAmount: 9999,
      subtotalAmount: 1,
      finalPrice: 1,
    })
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.total).toBe(595)
    const stored = await prisma.registration.findFirstOrThrow()
    expect(stored.totalAmount).toBe(595)
    expect(stored.discountAmount).toBe(100)
  })

  it('ignores a tampered price when no coupon is used', async () => {
    const res = await post({ ...payload(), totalAmount: 1 })
    expect(res.status).toBe(200)
    expect((await prisma.registration.findFirstOrThrow()).totalAmount).toBe(695)
  })

  it('returns a clear 400 for an invalid coupon and stores nothing', async () => {
    const res = await post({ ...payload(), couponCode: 'BOGUS' })
    expect(res.status).toBe(400)
    expect((await res.json()).error).toMatch(/not valid/i)
    expect(await prisma.registration.count()).toBe(0)
  })
})

describe('apply endpoint', () => {
  const apply = (body: Record<string, unknown>) =>
    validatePOST(
      new NextRequest('http://localhost/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    ).then((r) => r.json())

  it('returns the discount and new total (case-insensitive)', async () => {
    await makeCoupon()
    const out = await apply({ code: 'ub100', seminarId, ticketOptionId: fourDayId, quantity: 1 })
    expect(out).toMatchObject({ valid: true, code: 'UB100', subtotal: 695, discount: 100, total: 595 })
  })
  it('re-checks against a different ticket option', async () => {
    await makeCoupon()
    const out = await apply({ code: 'UB100', seminarId, ticketOptionId: twoDayId, quantity: 1 })
    expect(out).toMatchObject({ valid: false, code: 'wrong_option' })
  })
  it('reports unknown codes', async () => {
    const out = await apply({ code: 'NOPE', seminarId, ticketOptionId: fourDayId, quantity: 1 })
    expect(out).toMatchObject({ valid: false, code: 'invalid' })
  })
})

describe('payment status gives the use back', () => {
  it('releases on failed/refunded and re-claims when restored', async () => {
    const c = await makeCoupon({ maxUses: 1 })
    const { registration } = await createRegistration(prisma, reg({ couponCode: 'UB100' }))
    const uses = async () => (await prisma.coupon.findUniqueOrThrow({ where: { id: c.id } })).usesCount

    expect(await uses()).toBe(1)
    await syncRedemptionWithPaymentStatus(prisma, registration.id, 'failed')
    expect(await uses()).toBe(0)
    await syncRedemptionWithPaymentStatus(prisma, registration.id, 'failed') // idempotent
    expect(await uses()).toBe(0)
    expect(await syncRedemptionWithPaymentStatus(prisma, registration.id, 'paid')).toEqual({ ok: true })
    expect(await uses()).toBe(1)
  })

  it('refuses to restore if the limit was filled in the meantime', async () => {
    const c = await makeCoupon({ maxUses: 1 })
    const { registration } = await createRegistration(prisma, reg({ couponCode: 'UB100' }))
    await syncRedemptionWithPaymentStatus(prisma, registration.id, 'refunded')
    await createRegistration(prisma, reg({ email: 'new@example.com', couponCode: 'UB100' }))
    const r = await syncRedemptionWithPaymentStatus(prisma, registration.id, 'paid')
    expect(r.ok).toBe(false)
    expect((await prisma.coupon.findUniqueOrThrow({ where: { id: c.id } })).usesCount).toBe(1)
  })
})
})
