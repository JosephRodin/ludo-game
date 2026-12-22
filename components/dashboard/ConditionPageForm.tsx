'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import DeleteConfirmModal from './DeleteConfirmModal'
import ImageUpload from './ImageUpload'

export interface ConditionPageInitial {
  name?: string
  slug?: string
  description?: string
  imageUrl?: string | null
  sortOrder?: number
  section1Title?: string | null
  section1Body?: string | null
  section2Title?: string | null
  section2Body?: string | null
  section3Title?: string | null
  section3Body?: string | null
  section4Title?: string | null
  section4Body?: string | null
}

interface Props {
  pageId?: string
  initial?: ConditionPageInitial
}

const SECTION_KEYS = [1, 2, 3, 4] as const

export default function ConditionPageForm({ pageId, initial }: Props) {
  const router = useRouter()
  const isEdit = !!pageId

  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    imageUrl: initial?.imageUrl ?? '',
    sortOrder: initial?.sortOrder != null ? String(initial.sortOrder) : '0',
    section1Title: initial?.section1Title ?? '',
    section1Body: initial?.section1Body ?? '',
    section2Title: initial?.section2Title ?? '',
    section2Body: initial?.section2Body ?? '',
    section3Title: initial?.section3Title ?? '',
    section3Body: initial?.section3Body ?? '',
    section4Title: initial?.section4Title ?? '',
    section4Body: initial?.section4Body ?? '',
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

    const payload = {
      ...form,
      sortOrder: parseInt(form.sortOrder) || 0,
    }

    try {
      const res = await fetch(isEdit ? `/api/condition-pages/${pageId}` : '/api/condition-pages', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Failed to save page')
        return
      }

      router.push('/dashboard/conditions')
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
      const res = await fetch(`/api/condition-pages/${pageId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      router.push('/dashboard/conditions')
      router.refresh()
    } catch {
      setError('Failed to delete page.')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="dash-form" style={{ maxWidth: '860px' }}>
      {/* Core fields */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Card & Page Details</h3>
        <div className="dash-form-grid" style={{ marginBottom: '16px' }}>
          <div className="form-field">
            <label>Name <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="name" type="text" placeholder="e.g. Chronic Pain" required value={form.name} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Sort Order</label>
            <input name="sortOrder" type="number" value={form.sortOrder} onChange={handleChange} />
          </div>
          <div className="form-field" style={{ gridColumn: '1 / -1' }}>
            <label>
              URL Slug{' '}
              <span style={{ fontSize: '11px', color: '#aaa', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>
                (auto-generated from name, read-only)
              </span>
            </label>
            <input
              type="text"
              value={isEdit ? (initial?.slug ?? '') : slugify(form.name)}
              readOnly
              style={{ background: '#f0efed', color: '#53616B', cursor: 'default' }}
            />
            <div style={{ fontSize: '12px', color: '#53616B', marginTop: '5px' }}>
              Public URL preview:{' '}
              <span style={{ color: '#1E5F5F', fontFamily: 'monospace' }}>
                /manual-therapy/conditions/{isEdit ? (initial?.slug ?? '-') : (slugify(form.name) || '-')}
              </span>{' '}
              — live at this URL but not linked from navigation or included in the sitemap, and
              marked noindex so it won&apos;t show up in search.
            </div>
          </div>
          <div className="form-field" style={{ gridColumn: '1 / -1' }}>
            <label>Short Description <span style={{ color: '#1E5F5F' }}>*</span></label>
            <textarea
              name="description"
              placeholder="Shown on the Conditions Treated card and as the page's summary."
              required
              value={form.description}
              onChange={handleChange}
              style={{ minHeight: '80px' }}
            />
          </div>
        </div>
        <ImageUpload
          value={form.imageUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
          folder="conditions"
          label="Card / Page Image"
        />
      </div>

      {/* Content sections */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Page Content</h3>
        <div style={{ fontSize: '12px', color: '#53616B', marginTop: '-8px', marginBottom: '16px' }}>
          Up to 4 sections shown on the detail page, in order. Leave a section&apos;s title blank
          to skip it — the page falls back to a &ldquo;more detail coming soon&rdquo; notice until
          at least one section has content.
        </div>
        {SECTION_KEYS.map((n) => (
          <div
            key={n}
            style={{
              border: '1px solid rgba(30, 95, 95, 0.14)',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '12px',
              background: 'rgba(122, 158, 126, 0.06)',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#3D4852', marginBottom: '10px' }}>
              Section {n}
            </div>
            <div className="form-field" style={{ marginBottom: '12px' }}>
              <label>Section Title</label>
              <input
                type="text"
                placeholder="e.g. What to Expect"
                value={form[`section${n}Title` as keyof typeof form]}
                onChange={handleChange}
                name={`section${n}Title`}
              />
            </div>
            <div className="form-field">
              <label>Section Body</label>
              <textarea
                placeholder="Section content…"
                value={form[`section${n}Body` as keyof typeof form]}
                onChange={handleChange}
                name={`section${n}Body`}
                style={{ minHeight: '100px' }}
              />
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p
          style={{
            color: '#a83a26',
            fontSize: '13px',
            marginBottom: '16px',
            padding: '10px 16px',
            background: '#F6D9D3',
            borderRadius: '12px',
          }}
        >
          {error}
        </p>
      )}

      {/* Actions */}
      <div className="dash-form-actions" style={{ alignItems: 'center' }}>
        <button type="submit" disabled={submitting} className="dash-btn dash-btn-primary">
          {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Page'}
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
            Delete Page
          </button>
        )}
      </div>

      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this condition page?"
          message="This removes the card from the Manual Therapy page and takes its detail page offline. This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}
    </form>
  )
}
