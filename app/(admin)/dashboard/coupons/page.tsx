import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { formatMoney } from '@/lib/utils'
import CouponActiveToggle from '@/components/dashboard/CouponActiveToggle'

export const metadata: Metadata = { title: 'Coupons | Admin' }
export const dynamic = 'force-dynamic'

const fmtDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'

export default async function CouponsPage() {
  const [coupons, seminars] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.seminar.findMany({ select: { id: true, title: true, ticketOptions: { select: { id: true, name: true } } } }),
  ])
  const seminarTitle = new Map(seminars.map((s) => [s.id, s.title]))
  const optionName = new Map(seminars.flatMap((s) => s.ticketOptions.map((t) => [t.id, t.name] as const)))

  return (
    <div>
      <div className="dash-page-head">
        <div className="dash-page-head-row">
          <div>
            <h1>Coupons</h1>
            <p>{coupons.length} coupon{coupons.length !== 1 ? 's' : ''}</p>
          </div>
          <Link href="/dashboard/coupons/new" className="dash-btn dash-btn-primary">
            + Add Coupon
          </Link>
        </div>
      </div>

      <div className="dash-card">
        {coupons.length === 0 ? (
          <div className="dash-empty"><p className="title">No coupons yet.</p></div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Code', 'Discount', 'Applies to', 'Dates', 'Uses', 'Status', 'Actions'].map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => {
                  const scope =
                    c.seminarIds.length === 0 && c.ticketOptionIds.length === 0
                      ? 'Any workshop'
                      : [
                          ...c.seminarIds.map((id) => seminarTitle.get(id) ?? 'Unknown workshop'),
                          ...c.ticketOptionIds.map((id) => optionName.get(id) ?? 'Unknown option'),
                        ].join(' · ')
                  return (
                    <tr key={c.id}>
                      <td data-label="Code">
                        <div className="primary-cell">{c.code}</div>
                        {c.note && <div style={{ fontSize: '12px', color: '#53616B' }}>{c.note}</div>}
                      </td>
                      <td data-label="Discount" style={{ whiteSpace: 'nowrap' }}>
                        {c.discountType === 'percent' ? `${c.value}% off` : `${formatMoney(c.value)} off`}
                      </td>
                      <td data-label="Applies to" style={{ maxWidth: '280px' }}>{scope}</td>
                      <td data-label="Dates" style={{ whiteSpace: 'nowrap' }}>
                        {c.startsAt || c.expiresAt ? `${fmtDate(c.startsAt)} → ${fmtDate(c.expiresAt)}` : 'No limit'}
                      </td>
                      <td data-label="Uses" style={{ whiteSpace: 'nowrap' }}>
                        {c.usesCount} / {c.maxUses ?? '∞'}
                      </td>
                      <td data-label="Status"><CouponActiveToggle couponId={c.id} current={c.active} /></td>
                      <td data-label="Actions" style={{ whiteSpace: 'nowrap' }}>
                        <Link href={`/dashboard/coupons/${c.id}`} className="dash-btn dash-btn-outline dash-btn-sm">
                          Details
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
