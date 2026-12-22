'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatMoney } from '@/lib/utils'

export interface CouponSummary {
  id: string
  code: string
  discountType: string
  value: number
  seminarIds: string[]
  ticketOptionIds: string[]
  maxUses: number | null
  usesCount: number
  active: boolean
}

interface Props {
  seminarId: string
  coupons: CouponSummary[]
  ticketOptions: { id: string; name: string; price: number }[]
}

const describe = (c: CouponSummary) => (c.discountType === 'percent' ? `${c.value}% off` : `${formatMoney(c.value)} off`)

// Coupon codes for one workshop, managed from the workshop editor. Codes are
// the same records as on the Coupons page; this is a shortcut that scopes them
// to this workshop (and optionally to specific ticket options).
export default function CouponPanel({ seminarId, coupons, ticketOptions }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [attachId, setAttachId] = useState('')
  const [form, setForm] = useState({ code: '', discountType: 'fixed', value: '', maxUses: '', ticketOptionIds: [] as string[] })

  const forThis = coupons.filter((c) => c.seminarIds.length === 0 || c.seminarIds.includes(seminarId))
  const attachable = coupons.filter((c) => c.seminarIds.length > 0 && !c.seminarIds.includes(seminarId))
  const optionName = new Map(ticketOptions.map((t) => [t.id, t.name]))

  const call = async (url: string, method: string, body: unknown) => {
    setBusy(true)
    setError('')
    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong')
        return false
      }
      router.refresh()
      return true
    } catch {
      setError('Server error. Please try again.')
      return false
    } finally {
      setBusy(false)
    }
  }

  const toggleActive = (c: CouponSummary) => call(`/api/coupons/${c.id}`, 'PATCH', { active: !c.active })

  const attach = async () => {
    const c = coupons.find((x) => x.id === attachId)
    if (!c) return
    if (await call(`/api/coupons/${c.id}`, 'PATCH', { seminarIds: [...c.seminarIds, seminarId] })) setAttachId('')
  }

  const addCoupon = async () => {
    const ok = await call('/api/coupons', 'POST', {
      code: form.code,
      discountType: form.discountType,
      value: Number(form.value),
      maxUses: form.maxUses === '' ? null : Number(form.maxUses),
      seminarIds: [seminarId],
      ticketOptionIds: form.ticketOptionIds,
      active: true,
    })
    if (ok) setForm({ code: '', discountType: 'fixed', value: '', maxUses: '', ticketOptionIds: [] })
  }

  const toggleTicket = (id: string) =>
    setForm((f) => ({
      ...f,
      ticketOptionIds: f.ticketOptionIds.includes(id) ? f.ticketOptionIds.filter((x) => x !== id) : [...f.ticketOptionIds, id],
    }))

  return (
    <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <h3 className="dash-form-section-title" style={{ margin: 0 }}>Coupons</h3>
        <Link href="/dashboard/coupon-usage" className="dash-btn dash-btn-outline dash-btn-sm">View usage</Link>
      </div>
      <p style={{ fontSize: '12px', color: '#53616B', margin: '0 0 16px' }}>
        Customers type a coupon code in the &ldquo;Coupon code&rdquo; box on the payment step of the registration form.
        Codes added here apply to this workshop only. These changes save immediately; you don&apos;t need to press Save Changes.
      </p>

      {forThis.length === 0 ? (
        <p style={{ fontSize: '13px', color: '#53616B', marginBottom: '16px' }}>No coupons for this workshop yet.</p>
      ) : (
        <div className="dash-table-wrap" style={{ marginBottom: '20px' }}>
          <table className="dash-table">
            <thead>
              <tr>{['Code', 'Discount', 'Applies to', 'Uses', 'Status', ''].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {forThis.map((c) => (
                <tr key={c.id}>
                  <td data-label="Code"><div className="primary-cell">{c.code}</div></td>
                  <td data-label="Discount" style={{ whiteSpace: 'nowrap' }}>{describe(c)}</td>
                  <td data-label="Applies to">
                    {c.seminarIds.length === 0 && <span style={{ color: '#53616B' }}>All workshops · </span>}
                    {c.ticketOptionIds.length === 0
                      ? 'All tickets'
                      : c.ticketOptionIds.map((id) => optionName.get(id) ?? 'Other ticket').join(', ')}
                  </td>
                  <td data-label="Uses" style={{ whiteSpace: 'nowrap' }}>{c.usesCount} / {c.maxUses ?? '∞'}</td>
                  <td data-label="Status">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleActive(c)}
                      className={`dash-badge ${c.active ? 'dash-badge-success' : 'dash-badge-neutral'}`}
                      style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                      title="Click to activate or deactivate"
                    >
                      {c.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td data-label="">
                    <Link href={`/dashboard/coupons/${c.id}`} className="dash-btn dash-btn-outline dash-btn-sm">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ border: '1px solid rgba(30, 95, 95, 0.14)', borderRadius: '16px', padding: '18px', background: 'rgba(122, 158, 126, 0.06)', marginBottom: '14px' }}>
        <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '12px' }}>Add a coupon code</div>
        <div className="dash-form-grid" style={{ marginBottom: '12px' }}>
          <div className="form-field">
            <label>Code</label>
            <input type="text" placeholder="e.g. UB100" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} style={{ textTransform: 'uppercase' }} />
          </div>
          <div className="form-field">
            <label>Maximum total uses</label>
            <input type="number" min={1} step={1} placeholder="Unlimited" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Discount type</label>
            <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
              <option value="fixed">Fixed amount ($ off each ticket)</option>
              <option value="percent">Percentage (% off the total)</option>
            </select>
          </div>
          <div className="form-field">
            <label>{form.discountType === 'percent' ? 'Percent off' : 'Dollars off'}</label>
            <input type="number" min={0} step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          </div>
        </div>
        {ticketOptions.length > 0 && (
          <div className="form-field" style={{ marginBottom: '12px' }}>
            <label>Valid for ticket options (leave all unchecked for any ticket)</label>
            {ticketOptions.map((t) => (
              <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#3D4852', cursor: 'pointer', marginBottom: '4px' }}>
                <input type="checkbox" checked={form.ticketOptionIds.includes(t.id)} onChange={() => toggleTicket(t.id)} />
                {t.name} ({formatMoney(t.price)})
              </label>
            ))}
          </div>
        )}
        <button type="button" className="dash-btn dash-btn-primary dash-btn-sm" disabled={busy || !form.code || !form.value} onClick={addCoupon}>
          {busy ? 'Saving…' : 'Add coupon'}
        </button>
      </div>

      {attachable.length > 0 && (
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="form-field" style={{ minWidth: '260px' }}>
            <label>Use an existing coupon here too</label>
            <select value={attachId} onChange={(e) => setAttachId(e.target.value)}>
              <option value="">Choose a coupon…</option>
              {attachable.map((c) => (
                <option key={c.id} value={c.id}>{c.code} ({describe(c)})</option>
              ))}
            </select>
          </div>
          <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" disabled={busy || !attachId} onClick={attach}>
            Add to this workshop
          </button>
        </div>
      )}

      {error && (
        <p style={{ color: '#c0392b', fontSize: '13px', marginTop: '14px', padding: '10px 14px', background: '#fdf0f0', border: '1px solid #f5c6c6', borderRadius: '12px' }}>
          {error}
        </p>
      )}
    </div>
  )
}
