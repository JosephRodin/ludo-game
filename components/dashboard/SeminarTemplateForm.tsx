'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import DeleteConfirmModal from './DeleteConfirmModal'
import ImageUpload from './ImageUpload'

interface TicketOptionField {
  name: string
  description: string
  price: string
  seatsAvailable: string
}

export interface SeminarTemplateInitial {
  name?: string
  level?: string | null
  category?: string | null
  location?: string | null
  coverImageUrl?: string | null
  videoUrl?: string | null
  aboutCourse?: string | null
  schedule?: string | null
  whatToBring?: string | null
  whatToWear?: string | null
  cancellationPolicy?: string | null
  ceInfo?: string | null
  galleryImagesJson?: string | null
  ticketOptionsJson?: string | null
}

interface Props {
  templateId?: string
  initial?: SeminarTemplateInitial
}

export default function SeminarTemplateForm({ templateId, initial }: Props) {
  const router = useRouter()
  const isEdit = !!templateId

  const [form, setForm] = useState({
    name: initial?.name ?? '',
    level: initial?.level ?? '',
    category: initial?.category ?? '',
    location: initial?.location ?? '',
    coverImageUrl: initial?.coverImageUrl ?? '',
    videoUrl: initial?.videoUrl ?? '',
    aboutCourse: initial?.aboutCourse ?? '',
    schedule: initial?.schedule ?? '',
    whatToBring: initial?.whatToBring ?? '',
    whatToWear: initial?.whatToWear ?? '',
    cancellationPolicy: initial?.cancellationPolicy ?? '',
    ceInfo: initial?.ceInfo ?? '',
  })

  const parsedGallery: string[] = (() => {
    try {
      const arr = JSON.parse(initial?.galleryImagesJson ?? '[]')
      return Array.isArray(arr) ? arr : []
    } catch {
      return []
    }
  })()
  const [galleryImages, setGalleryImages] = useState<string[]>([
    parsedGallery[0] ?? '',
    parsedGallery[1] ?? '',
    parsedGallery[2] ?? '',
  ])

  const parsedTickets: TicketOptionField[] = (() => {
    try {
      const arr = JSON.parse(initial?.ticketOptionsJson ?? '[]')
      if (!Array.isArray(arr)) return []
      return arr.map((t) => ({
        name: t.name ?? '',
        description: t.description ?? '',
        price: t.price != null ? String(t.price) : '',
        seatsAvailable: t.seatsAvailable != null ? String(t.seatsAvailable) : '',
      }))
    } catch {
      return []
    }
  })()
  const [tickets, setTickets] = useState<TicketOptionField[]>(
    parsedTickets.length > 0 ? parsedTickets : [{ name: '', description: '', price: '', seatsAvailable: '' }]
  )

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const addTicket = () => setTickets((prev) => [...prev, { name: '', description: '', price: '', seatsAvailable: '' }])
  const removeTicket = (i: number) => setTickets((prev) => prev.filter((_, idx) => idx !== i))
  const updateTicket = (i: number, field: keyof TicketOptionField, value: string) =>
    setTickets((prev) => prev.map((t, idx) => (idx === i ? { ...t, [field]: value } : t)))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const payload = {
      ...form,
      galleryImagesJson: JSON.stringify(galleryImages.filter(Boolean)),
      ticketOptionsJson: JSON.stringify(
        tickets
          .filter((t) => t.name)
          .map((t) => ({
            name: t.name,
            description: t.description || null,
            price: parseFloat(t.price) || 0,
            seatsAvailable: t.seatsAvailable ? parseInt(t.seatsAvailable) : null,
          }))
      ),
    }

    try {
      const res = await fetch(isEdit ? `/api/seminar-templates/${templateId}` : '/api/seminar-templates', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Failed to save template')
        return
      }

      router.push('/dashboard/templates')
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
      const res = await fetch(`/api/seminar-templates/${templateId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      router.push('/dashboard/templates')
      router.refresh()
    } catch {
      setError('Failed to delete template.')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="dash-form" style={{ maxWidth: '860px' }}>
      {/* Core fields */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Template Details</h3>
        <div style={{ fontSize: '12px', color: '#53616B', marginTop: '-8px', marginBottom: '16px' }}>
          Reusable course content — dates, location specifics, and instructor are set per workshop
          when you create one from this template.
        </div>
        <div className="dash-form-grid" style={{ marginBottom: '16px' }}>
          <div className="form-field" style={{ gridColumn: '1 / -1' }}>
            <label>Template Name <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="name" type="text" placeholder="e.g. Trager® Level 1" required value={form.name} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Level</label>
            <input name="level" type="text" placeholder="e.g. Level 1, Level 3, Open" value={form.level} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Category</label>
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="">Select…</option>
              <option value="trager">Trager® Certification</option>
              <option value="somatic">Somatic / Movement</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-field">
            <label>Default Location</label>
            <input name="location" type="text" placeholder="e.g. Seattle, WA" value={form.location} onChange={handleChange} />
          </div>
        </div>
      </div>

      {/* Media */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Media</h3>
        <div style={{ marginBottom: '20px' }}>
          <ImageUpload
            value={form.coverImageUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, coverImageUrl: url }))}
            folder="seminars"
            label="Cover Image"
          />
        </div>
        <div className="form-field">
          <label>Video URL</label>
          <input
            name="videoUrl"
            type="text"
            placeholder="https://... (YouTube, Vimeo, or a direct .mp4 link)"
            value={form.videoUrl}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Gallery Images */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Gallery Images</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }} className="gallery-grid">
          {[0, 1, 2].map((i) => (
            <ImageUpload
              key={i}
              value={galleryImages[i]}
              onChange={(url) => setGalleryImages((prev) => prev.map((v, idx) => (idx === i ? url : v)))}
              folder="seminars"
              label={`Gallery Image ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Ticket Options */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 className="dash-form-section-title" style={{ margin: 0 }}>Default Ticket Options</h3>
          <button type="button" onClick={addTicket} className="dash-btn dash-btn-outline dash-btn-sm">+ Add Ticket</button>
        </div>
        {tickets.map((t, i) => (
          <div
            key={i}
            className="ticket-row"
            style={{
              border: '1px solid rgba(30, 95, 95, 0.14)',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '12px',
              background: 'rgba(122, 158, 126, 0.06)',
              position: 'relative',
            }}
          >
            <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
              {tickets.length > 1 && (
                <button type="button" onClick={() => removeTicket(i)} className="dash-btn dash-btn-danger dash-btn-sm">✕ Remove</button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }} className="tickets-grid">
              <div className="form-field">
                <label>Name</label>
                <input type="text" placeholder="Full Certification Package" value={t.name} onChange={(e) => updateTicket(i, 'name', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Description</label>
                <input type="text" placeholder="e.g. Both weekends" value={t.description} onChange={(e) => updateTicket(i, 'description', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Price ($)</label>
                <input type="number" placeholder="995" min="0" step="0.01" value={t.price} onChange={(e) => updateTicket(i, 'price', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Seats Available</label>
                <input type="number" placeholder="Leave blank = unlimited" min="0" value={t.seatsAvailable} onChange={(e) => updateTicket(i, 'seatsAvailable', e.target.value)} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Content sections */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Course Content</h3>
        {[
          { name: 'aboutCourse', label: 'About This Course' },
          { name: 'schedule', label: 'Schedule (one item per line)' },
          { name: 'whatToBring', label: 'What to Bring (one item per line)' },
          { name: 'whatToWear', label: 'What to Wear (one item per line)' },
          { name: 'cancellationPolicy', label: 'Cancellation Policy' },
          { name: 'ceInfo', label: 'CE / Continuing Education Info' },
        ].map((field) => (
          <div key={field.name} className="form-field" style={{ marginBottom: '20px' }}>
            <label>{field.label}</label>
            <textarea
              name={field.name}
              placeholder={field.label}
              value={form[field.name as keyof typeof form]}
              onChange={handleChange}
              style={{ minHeight: field.name === 'aboutCourse' ? '160px' : '100px' }}
            />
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
          {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Template'}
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
            Delete Template
          </button>
        )}
      </div>

      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this template?"
          message="This will permanently delete the template. Workshops already created from it are not affected."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}

      <style>{`
        @media (max-width: 768px) {
          .tickets-grid { grid-template-columns: 1fr 1fr !important; }
          .gallery-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .tickets-grid { grid-template-columns: 1fr !important; }
          .gallery-grid { grid-template-columns: 1fr !important; }
          .ticket-row { padding-top: 52px !important; }
        }
      `}</style>
    </form>
  )
}
