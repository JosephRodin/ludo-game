'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import DeleteConfirmModal from './DeleteConfirmModal'

export interface WorkshopOption {
  id: string
  title: string
  ticketOptions: { id: string; name: string; price: number }[]
}

interface CouponFormProps {
  couponId?: string
  workshops: WorkshopOption[]
  hasRedemptions?: boolean
  initial?: {
    code?: string
    discountType?: string
    value?: number
    seminarIds?: string[]
    ticketOptionIds?: string[]
    startsAt?: string
    expiresAt?: string
    maxUses?: number | null
    active?: boolean
    note?: string | null
  }
}

export default function CouponForm({ couponId, workshops, hasRedemptions, initial }: CouponFormProps) {
  const router = useRouter()
  const isEdit = !!couponId

  const [form, setForm] = useState({
    code: initial?.code ?? '',
    discountType: initial?.discountType ?? 'fixed',
    value: initial?.value !== undefined ? String(initial.value) : '',
    seminarIds: initial?.seminarIds ?? [],
    ticketOptionIds: initial?.ticketOptionIds ?? [],
    startsAt: initial?.startsAt ?? '',
    expiresAt: initial?.expiresAt ?? '',
    maxUses: initial?.maxUses != null ? String(initial.maxUses) : '',
    active: initial?.active ?? true,
    note: initial?.note ?? '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  const toggleIn = (key: 'seminarIds' | 'ticketOptionIds', id: string) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(id) ? prev[key].filter((x) => x !== id) : [...prev[key], id],
    }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch(isEdit ? `/api/coupons/${couponId}` : '/api/coupons', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          value: Number(form.value),
          maxUses: form.maxUses === '' ? null : Number(form.maxUses),
          startsAt: form.startsAt || null,
          expiresAt: form.expiresAt || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to save coupon')
        return
      }
      router.push('/dashboard/coupons')
      router.refresh()
    } catch {
      setError('Server error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch(`/api/coupons/${couponId}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Failed to delete coupon')
        setShowDeleteConfirm(false)
        setSubmitting(false)
        return
      }
      router.push('/dashboard/coupons')
      router.refresh()
    } catch {
      setError('Failed to delete coupon.')
      setSubmitting(false)
    }
  }

  const checkRow: React.CSSProperties = {
    display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#3D4852', cursor: 'pointer', marginBottom: '6px',
  }

  return (
    <div className="dash-card dash-card-pad" style={{ maxWidth: '720px' }}>
      <form onSubmit={handleSubmit} className="dash-form">
        <div className="dash-form-grid" style={{ marginBottom: '20px' }}>
          <div className="form-field">
            <label>Code <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="code" type="text" placeholder="e.g. UB100" required value={form.code} onChange={handleChange} style={{ textTransform: 'uppercase' }} />
            <p style={{ fontSize: '12px', color: '#53616B', marginTop: '6px' }}>Not case-sensitive for customers.</p>
          </div>
          <div className="form-field">
            <label>Maximum total uses</label>
            <input name="maxUses" type="number" min={1} step={1} placeholder="Unlimited" value={form.maxUses} onChange={handleChange} />
          </div>
        </div>

        <div className="dash-form-grid" style={{ marginBottom: '20px' }}>
          <div className="form-field">
            <label>Discount type <span style={{ color: '#1E5F5F' }}>*</span></label>
            <select name="discountType" value={form.discountType} onChange={handleChange}>
              <option value="fixed">Fixed amount ($ off each ticket)</option>
              <option value="percent">Percentage (% off the total)</option>
            </select>
          </div>
          <div className="form-field">
            <label>{form.discountType === 'percent' ? 'Percent off' : 'Dollars off'} <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="value" type="number" min={0} step="0.01" required value={form.value} onChange={handleChange} />
          </div>
        </div>

        <div className="dash-form-grid" style={{ marginBottom: '20px' }}>
          <div className="form-field">
            <label>Starts</label>
            <input name="startsAt" type="date" value={form.startsAt} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Expires</label>
            <input name="expiresAt" type="date" value={form.expiresAt} onChange={handleChange} />
          </div>
        </div>

        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Limit to workshops &amp; ticket options</label>
          <p style={{ fontSize: '12px', color: '#53616B', margin: '0 0 10px' }}>
            Leave everything unchecked to allow any workshop and any ticket. Checking a workshop limits the
            coupon to it; checking specific ticket options limits it further.
          </p>
          {workshops.map((w) => (
            <div key={w.id} style={{ marginBottom: '12px' }}>
              <label style={{ ...checkRow, fontWeight: 600, marginBottom: '4px' }}>
                <input type="checkbox" checked={form.seminarIds.includes(w.id)} onChange={() => toggleIn('seminarIds', w.id)} />
                {w.title}
              </label>
              <div style={{ paddingLeft: '26px' }}>
                {w.ticketOptions.map((t) => (
                  <label key={t.id} style={checkRow}>
                    <input type="checkbox" checked={form.ticketOptionIds.includes(t.id)} onChange={() => toggleIn('ticketOptionIds', t.id)} />
                    {t.name} (${t.price})
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Internal note</label>
          <textarea name="note" placeholder="Only visible to admins" value={form.note} onChange={handleChange} style={{ minHeight: '70px' }} />
        </div>

        <label style={{ ...checkRow, marginBottom: '4px' }}>
          <input type="checkbox" name="active" checked={form.active} onChange={handleChange} />
          Active: customers can use this code
        </label>

        {error && (
          <p style={{ color: '#c0392b', fontSize: '13px', marginTop: '16px', padding: '10px 14px', background: '#fdf0f0', border: '1px solid #f5c6c6', borderRadius: '12px' }}>
            {error}
          </p>
        )}

        <div className="dash-form-actions">
          <button type="submit" disabled={submitting} className="dash-btn dash-btn-primary">
            {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Coupon'}
          </button>
          <button type="button" onClick={() => router.back()} className="dash-btn dash-btn-outline">
            Cancel
          </button>
          {isEdit && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="dash-btn dash-btn-danger"
              style={{ marginLeft: 'auto' }}
              disabled={hasRedemptions}
              title={hasRedemptions ? 'This coupon has redemptions. Deactivate it instead.' : undefined}
            >
              Delete Coupon
            </button>
          )}
        </div>
      </form>

      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this coupon?"
          message="This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}
    </div>
  )
}
