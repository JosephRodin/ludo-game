import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { parseCouponInput } from '@/lib/couponInput'

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isLoggedIn) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const parsed = parseCouponInput(await req.json())
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
    const existing = await prisma.coupon.findUnique({ where: { code: parsed.data.code } })
    if (existing) return NextResponse.json({ error: 'A coupon with that code already exists' }, { status: 409 })
    const coupon = await prisma.coupon.create({ data: parsed.data })
    return NextResponse.json({ ok: true, coupon })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
