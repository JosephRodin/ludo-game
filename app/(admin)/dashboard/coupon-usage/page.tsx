import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import CouponUsageTable from '@/components/dashboard/CouponUsageTable'

export const metadata: Metadata = { title: 'Coupon Usage | Admin' }
export const dynamic = 'force-dynamic'

export default async function CouponUsagePage({
  searchParams,
}: {
  searchParams: Promise<{ coupon?: string }>
}) {
  const { coupon: couponParam } = await searchParams
  const [redemptions, coupons, seminars] = await Promise.all([
    prisma.couponRedemption.findMany({ orderBy: { createdAt: 'desc' }, include: { coupon: { select: { code: true } } } }),
    prisma.coupon.findMany({ orderBy: { code: 'asc' }, select: { id: true, code: true } }),
    prisma.seminar.findMany({ orderBy: { createdAt: 'asc' }, select: { id: true, title: true } }),
  ])

  const rows = redemptions.map((r) => ({
    id: r.id,
    couponId: r.couponId,
    couponCode: r.coupon.code,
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

  return (
    <div>
      <div className="dash-page-head">
        <h1>Coupon Usage</h1>
        <p>Every registration that used a coupon code.</p>
      </div>
      <CouponUsageTable
        rows={rows}
        coupons={coupons}
        workshops={seminars}
        initialCouponId={coupons.some((c) => c.id === couponParam) ? couponParam : ''}
      />
    </div>
  )
}
