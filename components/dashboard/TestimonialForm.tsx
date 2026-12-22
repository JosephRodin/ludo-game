'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import DeleteConfirmModal from './DeleteConfirmModal'

interface TestimonialFormProps {
  testimonialId?: string
  initial?: {
    quote?: string
    name?: string
    title?: string | null
    active?: boolean
    sortOrder?: number
  }
}

export default function TestimonialForm({ testimonialId, initial }: TestimonialFormProps) {
  const router = useRouter()
  const isEdit = !!testimonialId

  const [form, setForm] = useState({
    quote: initial?.quote ?? '',
    name: initial?.name ?? '',
    title: initial?.title ?? '',
    active: initial?.active ?? true,
    sortOrder: initial?.sortOrder ?? 0,
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : type === 'number'
            ? Number(value)
            : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await fetch(isEdit ? `/api/testimonials/${testimonialId}` : '/api/testimonials', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Failed to save testimonial')
        return
      }

      router.push('/dashboard/testimonials')
      router.refresh()
    } catch {
      setError('Server error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    try {
      const res = await fetch(`/api/testimonials/${testimonialId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      router.push('/dashboard/testimonials')
      router.refresh()
    } catch {
      setError('Failed to delete testimonial.')
      setSubmitting(false)
    }
  }

  return (
    <div className="dash-card dash-card-pad" style={{ maxWidth: '640px' }}>
      <form onSubmit={handleSubmit} className="dash-form">
        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Quote <span style={{ color: '#1E5F5F' }}>*</span></label>
          <textarea name="quote" placeholder="The testimonial text" required value={form.quote} onChange={handleChange} style={{ minHeight: '100px' }} />
        </div>

        <div className="dash-form-grid" style={{ marginBottom: '20px' }}>
          <div className="form-field">
            <label>Person Name <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="name" type="text" placeholder="e.g. Debi Kinsler Cavin" required value={form.name} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Title / Credentials</label>
            <input name="title" type="text" placeholder="e.g. Licensed Massage Practitioner" value={form.title} onChange={handleChange} />
          </div>
        </div>

        <div className="form-field" style={{ marginBottom: '20px', maxWidth: '180px' }}>
          <label>Sort Order</label>
          <input name="sortOrder" type="number" step={1} value={form.sortOrder} onChange={handleChange} />
          <p style={{ fontSize: '12px', color: '#53616B', marginTop: '6px' }}>
            Lower numbers appear first in the homepage carousel.
          </p>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#3D4852', cursor: 'pointer', marginBottom: '4px' }}>
          <input type="checkbox" name="active" checked={form.active} onChange={handleChange} />
          Active: show on the public homepage
        </label>

        {error && (
          <p style={{ color: '#c0392b', fontSize: '13px', marginTop: '16px', padding: '10px 14px', background: '#fdf0f0', border: '1px solid #f5c6c6', borderRadius: '12px' }}>
            {error}
          </p>
        )}

        <div className="dash-form-actions">
          <button type="submit" disabled={submitting} className="dash-btn dash-btn-primary">
            {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Testimonial'}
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
            >
              Delete Testimonial
            </button>
          )}
        </div>
      </form>

      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this testimonial?"
          message="This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}
    </div>
  )
}
