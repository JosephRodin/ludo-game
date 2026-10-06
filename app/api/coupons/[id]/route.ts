import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { parseCouponInput } from '@/lib/couponInput'

type Ctx = { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const session = await getSession()
  if (!session.isLoggedIn) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    const body = await req.json()

    // Partial updates from the lists / workshop editor: activate or deactivate,
    // and which workshops / ticket options a coupon applies to.
    const keys = Object.keys(body)
    if (keys.length > 0 && keys.every((k) => ['active', 'seminarIds', 'ticketOptionIds'].includes(k))) {
      const data: { active?: boolean; seminarIds?: string[]; ticketOptionIds?: string[] } = {}
      if (typeof body.active === 'boolean') data.active = body.active
      for (const k of ['seminarIds', 'ticketOptionIds'] as const) {
        if (Array.isArray(body[k])) data[k] = body[k].filter((x: unknown): x is string => typeof x === 'string')
      }
      const coupon = await prisma.coupon.update({ where: { id }, data })
      return NextResponse.json({ ok: true, coupon })
    }

    const parsed = parseCouponInput(body)
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
    const clash = await prisma.coupon.findFirst({ where: { code: parsed.data.code, NOT: { id } } })
    if (clash) return NextResponse.json({ error: 'A coupon with that code already exists' }, { status: 409 })
    const coupon = await prisma.coupon.update({ where: { id }, data: parsed.data })
    return NextResponse.json({ ok: true, coupon })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const session = await getSession()
  if (!session.isLoggedIn) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    const redemptions = await prisma.couponRedemption.count({ where: { couponId: id } })
    if (redemptions > 0) {
      return NextResponse.json(
        { error: 'This coupon has redemptions and cannot be deleted. Deactivate it instead.' },
        { status: 409 }
      )
    }
    await prisma.coupon.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
