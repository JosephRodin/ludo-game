'use client'

import { useMemo, useState } from 'react'
import { formatMoney } from '@/lib/utils'
import ExportRegistrationsButton from './ExportRegistrationsButton'

export interface UsageRow {
  id: string
  couponId: string
  couponCode: string
  name: string
  email: string
  seminarId: string
  seminarTitle: string
  ticketOptionName: string
  quantity: number
  originalPrice: number
  discountAmount: number
  finalPrice: number
  createdAt: string
  released: boolean
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })

interface Props {
  rows: UsageRow[]
  coupons: { id: string; code: string }[]
  workshops: { id: string; title: string }[]
  initialCouponId?: string
  // Hide the coupon filter on a single coupon's detail page.
  hideCouponFilter?: boolean
  filenamePrefix?: string
}

export default function CouponUsageTable({ rows, coupons, workshops, initialCouponId = '', hideCouponFilter, filenamePrefix = 'coupon-usage' }: Props) {
  const [couponId, setCouponId] = useState(initialCouponId)
  const [seminarId, setSeminarId] = useState('')

  const filtered = useMemo(
    () => rows.filter((r) => (!couponId || r.couponId === couponId) && (!seminarId || r.seminarId === seminarId)),
    [rows, couponId, seminarId]
  )

  const totalDiscount = filtered.filter((r) => !r.released).reduce((s, r) => s + r.discountAmount, 0)

  const exportHeaders = ['Coupon', 'Name', 'Email', 'Workshop', 'Ticket', 'Qty', 'Original price', 'Discount', 'Final price', 'Date', 'Status']
  const exportRows = filtered.map((r) => [
    r.couponCode, r.name, r.email, r.seminarTitle, r.ticketOptionName, r.quantity,
    r.originalPrice.toFixed(2), r.discountAmount.toFixed(2), r.finalPrice.toFixed(2),
    fmtDate(r.createdAt), r.released ? 'Released (payment failed/refunded)' : 'Counted',
  ])

  return (
    <div>
      <div className="dash-card dash-card-pad" style={{ marginBottom: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        {!hideCouponFilter && (
          <div className="form-field" style={{ minWidth: '180px' }}>
            <label htmlFor="usage-coupon">Coupon</label>
            <select id="usage-coupon" value={couponId} onChange={(e) => setCouponId(e.target.value)}>
              <option value="">All coupons</option>
              {coupons.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
            </select>
          </div>
        )}
        <div className="form-field" style={{ minWidth: '240px' }}>
          <label htmlFor="usage-workshop">Workshop</label>
          <select id="usage-workshop" value={seminarId} onChange={(e) => setSeminarId(e.target.value)}>
            <option value="">All workshops</option>
            {workshops.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
          </select>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '13px', color: '#53616B' }}>
            {filtered.length} redemption{filtered.length !== 1 ? 's' : ''} · {formatMoney(totalDiscount)} discounted
          </span>
          <ExportRegistrationsButton headers={exportHeaders} rows={exportRows} filenamePrefix={filenamePrefix} />
        </div>
      </div>

      <div className="dash-card">
        {filtered.length === 0 ? (
          <div className="dash-empty"><p className="title">No coupon redemptions yet.</p></div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Coupon', 'Name', 'Email', 'Workshop', 'Ticket', 'Qty', 'Original', 'Discount', 'Final', 'Date'].map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} style={r.released ? { opacity: 0.55 } : undefined}>
                    <td data-label="Coupon"><div className="primary-cell">{r.couponCode}</div>{r.released && <span style={{ fontSize: '11px', color: '#c0392b' }}>released</span>}</td>
                    <td data-label="Name">{r.name}</td>
                    <td data-label="Email">{r.email}</td>
                    <td data-label="Workshop">{r.seminarTitle}</td>
                    <td data-label="Ticket">{r.ticketOptionName}</td>
                    <td data-label="Qty" style={{ textAlign: 'center' }}>{r.quantity}</td>
                    <td data-label="Original" style={{ whiteSpace: 'nowrap' }}>{formatMoney(r.originalPrice)}</td>
                    <td data-label="Discount" style={{ whiteSpace: 'nowrap' }}>−{formatMoney(r.discountAmount)}</td>
                    <td data-label="Final" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{formatMoney(r.finalPrice)}</td>
                    <td data-label="Date" style={{ whiteSpace: 'nowrap' }}>{fmtDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
