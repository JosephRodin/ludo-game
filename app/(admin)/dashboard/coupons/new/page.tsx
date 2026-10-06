import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import CouponForm from '@/components/dashboard/CouponForm'

export const metadata: Metadata = { title: 'Add Coupon | Admin' }
export const dynamic = 'force-dynamic'

export default async function NewCouponPage() {
  const workshops = await prisma.seminar.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, title: true, ticketOptions: { orderBy: { sortOrder: 'asc' }, select: { id: true, name: true, price: true } } },
  })
  return (
    <div>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/coupons" style={{ color: '#1E5F5F', textDecoration: 'none' }}>Coupons</Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add Coupon
      </nav>
      <div className="dash-page-head"><h1>Add Coupon</h1></div>
      <CouponForm workshops={workshops} />
    </div>
  )
}
