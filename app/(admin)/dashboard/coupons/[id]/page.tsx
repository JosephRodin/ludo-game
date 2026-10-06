import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import CouponForm from '@/components/dashboard/CouponForm'
import CouponUsageTable from '@/components/dashboard/CouponUsageTable'

export const metadata: Metadata = { title: 'Coupon | Admin' }
export const dynamic = 'force-dynamic'

const isoDate = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : '')

export default async function CouponDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const coupon = await prisma.coupon.findUnique({
    where: { id },
    include: { redemptions: { orderBy: { createdAt: 'desc' } } },
  })
  if (!coupon) notFound()

  const workshops = await prisma.seminar.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, title: true, ticketOptions: { orderBy: { sortOrder: 'asc' }, select: { id: true, name: true, price: true } } },
  })

  const rows = coupon.redemptions.map((r) => ({
    id: r.id,
    couponId: r.couponId,
    couponCode: coupon.code,
    name: r.name,
    email: r.email,
    seminarId: r.seminarId,
    seminarTitle: r.seminarTitle,
    ticketOptionName: r.ticketOptionName,
    quantity: r.quantity,
    originalPrice: r.originalPrice,
    discountAmount: r.discountAmount,
    finalPrice: r.finalPrice,
    createdAt: r.createdAt.toISOString(),
    released: !!r.releasedAt,
  }))
  const usedWorkshops = workshops.filter((w) => rows.some((r) => r.seminarId === w.id))

  return (
    <div>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/coupons" style={{ color: '#1E5F5F', textDecoration: 'none' }}>Coupons</Link>
        <span style={{ margin: '0 8px' }}>›</span>
        {coupon.code}
      </nav>
      <div className="dash-page-head">
        <h1>{coupon.code}</h1>
        <p>Used {coupon.usesCount} of {coupon.maxUses ?? 'unlimited'} times</p>
      </div>

      <CouponForm
        couponId={coupon.id}
        workshops={workshops}
        hasRedemptions={coupon.redemptions.length > 0}
        initial={{
          code: coupon.code,
          discountType: coupon.discountType,
          value: coupon.value,
          seminarIds: coupon.seminarIds,
          ticketOptionIds: coupon.ticketOptionIds,
          startsAt: isoDate(coupon.startsAt),
          expiresAt: isoDate(coupon.expiresAt),
          maxUses: coupon.maxUses,
          active: coupon.active,
          note: coupon.note,
        }}
      />

      <h2 style={{ margin: '36px 0 14px', fontSize: '20px' }}>Who used this coupon</h2>
      <CouponUsageTable
        rows={rows}
        coupons={[{ id: coupon.id, code: coupon.code }]}
        workshops={usedWorkshops.map((w) => ({ id: w.id, title: w.title }))}
        hideCouponFilter
        filenamePrefix={`coupon-${coupon.code.toLowerCase()}`}
      />
    </div>
  )
}
