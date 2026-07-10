'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ImageUpload from './ImageUpload'
import DeleteConfirmModal from './DeleteConfirmModal'

interface InstructorFormProps {
  instructorId?: string
  initial?: {
    name?: string
    photoUrl?: string | null
    bio?: string | null
    email?: string | null
    credentials?: string | null
  }
}

export default function InstructorForm({ instructorId, initial }: InstructorFormProps) {
  const router = useRouter()
  const isEdit = !!instructorId

  const [form, setForm] = useState({
    name: initial?.name ?? '',
    photoUrl: initial?.photoUrl ?? '',
    bio: initial?.bio ?? '',
    email: initial?.email ?? '',
    credentials: initial?.credentials ?? '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await fetch(isEdit ? `/api/instructors/${instructorId}` : '/api/instructors', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Failed to save instructor')
        return
      }

      router.push('/dashboard/instructors')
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
      const res = await fetch(`/api/instructors/${instructorId}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to delete instructor.')
        setShowDeleteConfirm(false)
        setSubmitting(false)
        return
      }
      router.push('/dashboard/instructors')
      router.refresh()
    } catch {
      setError('Failed to delete instructor.')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '640px' }}>
      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', padding: '28px 28px', marginBottom: '24px' }}>
        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Name <span style={{ color: '#1E5F5F' }}>*</span></label>
          <input name="name" type="text" placeholder="e.g. Joseph Rodin" required value={form.name} onChange={handleChange} />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <ImageUpload
            value={form.photoUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, photoUrl: url }))}
            folder="instructors"
            label="Photo"
          />
        </div>

        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Credentials</label>
          <input name="credentials" type="text" placeholder="e.g. LMHC · LMT · Trager® Instructor" value={form.credentials} onChange={handleChange} />
        </div>

        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label>Email</label>
          <input name="email" type="email" placeholder="instructor@example.com" value={form.email} onChange={handleChange} />
        </div>

        <div className="form-field">
          <label>Bio</label>
          <textarea name="bio" placeholder="Short bio for public instructor cards" value={form.bio} onChange={handleChange} style={{ minHeight: '120px' }} />
        </div>
      </div>

      {error && (
        <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '16px', padding: '10px 14px', background: '#fdf0f0', border: '1px solid #f5c6c6' }}>
          {error}
        </p>
      )}

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="submit" disabled={submitting} className="btn-teal">
          {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Instructor'}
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
            Delete Instructor
          </button>
        )}
      </div>

      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this instructor?"
          message="This cannot be undone. If this instructor still has seminars assigned, the deletion will be blocked until those seminars are reassigned."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}
    </form>
  )
}
