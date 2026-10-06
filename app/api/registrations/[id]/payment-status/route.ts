import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { randomPaymentMethod } from '@/lib/payment'
import { syncRedemptionWithPaymentStatus } from '@/lib/coupons'

const VALID_STATUSES = ['unpaid', 'paid', 'refunded', 'failed']

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    const { paymentStatus } = await req.json()

    if (!VALID_STATUSES.includes(paymentStatus)) {
      return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 })
    }

    // Keep paymentDate/Amount/Method consistent with the new status. This is
    // the manual-entry path (an admin flipping the status by hand); a real
    // payment processor integration would instead write these fields from
    // its webhook payload and likely wouldn't need this endpoint at all.
    const existing = await prisma.registration.findUnique({
      where: { id },
      select: { totalAmount: true, paymentAmount: true, paymentMethod: true },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Registration not found' }, { status: 404 })
    }

    let data: {
      paymentStatus: string
      paymentDate: Date | null
      paymentAmount: number | null
      paymentMethod: string | null
    }

    if (paymentStatus === 'unpaid') {
      data = { paymentStatus, paymentDate: null, paymentAmount: null, paymentMethod: null }
    } else if (paymentStatus === 'paid') {
      data = {
        paymentStatus,
        paymentDate: new Date(),
        paymentAmount: existing.totalAmount,
        paymentMethod: existing.paymentMethod ?? randomPaymentMethod(),
      }
    } else if (paymentStatus === 'refunded') {
      data = {
        paymentStatus,
        paymentDate: new Date(),
        paymentAmount: existing.paymentAmount ?? existing.totalAmount,
        paymentMethod: existing.paymentMethod ?? randomPaymentMethod(),
      }
    } else {
      // failed — no successful charge, so no amount collected
      data = {
        paymentStatus,
        paymentDate: new Date(),
        paymentAmount: null,
        paymentMethod: existing.paymentMethod ?? randomPaymentMethod(),
      }
    }

    // Failed/refunded payments give the coupon use back; reverting takes it again.
    const registration = await prisma.$transaction(async (tx) => {
      const sync = await syncRedemptionWithPaymentStatus(tx, id, paymentStatus)
      if (!sync.ok) throw new Error(sync.message)
      return tx.registration.update({ where: { id }, data })
    })

    return NextResponse.json({ ok: true, registration })
  } catch (err) {
    if (err instanceof Error && err.message.includes('usage limit')) {
      return NextResponse.json({ error: err.message }, { status: 409 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
