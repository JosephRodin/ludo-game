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
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }))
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
    <form onSubmit={handleSubmit} style={{ maxWidth: '640px' }}>
      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', padding: '28px 28px', marginBottom: '24px' }}>
        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Quote <span style={{ color: '#1E5F5F' }}>*</span></label>
          <textarea name="quote" placeholder="The testimonial text" required value={form.quote} onChange={handleChange} style={{ minHeight: '100px' }} />
        </div>
        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Person Name <span style={{ color: '#1E5F5F' }}>*</span></label>
          <input name="name" type="text" placeholder="e.g. Debi Kinsler Cavin" required value={form.name} onChange={handleChange} />
        </div>
        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Title / Credentials</label>
          <input name="title" type="text" placeholder="e.g. Licensed Massage Practitioner" value={form.title} onChange={handleChange} />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#3D4852', cursor: 'pointer' }}>
          <input type="checkbox" name="active" checked={form.active} onChange={handleChange} />
          Active — show on the public homepage
        </label>
      </div>

      {error && (
        <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '16px', padding: '10px 14px', background: '#fdf0f0', border: '1px solid #f5c6c6' }}>
          {error}
        </p>
      )}

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="submit" disabled={submitting} className="btn-teal">
          {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Testimonial'}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-outline-teal" style={{ padding: '14px 24px' }}>
          Cancel
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              color: '#c0392b',
              border: '1px solid #c0392b',
              padding: '14px 24px',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '12px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Delete Testimonial
          </button>
        )}
      </div>

      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this testimonial?"
          message="This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}
    </form>
  )
}
