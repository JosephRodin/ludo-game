'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import { parseVideoEmbed } from '@/lib/video'
import DeleteConfirmModal from './DeleteConfirmModal'
import ImageUpload from './ImageUpload'

interface TicketOption {
  name: string
  description: string
  price: string
  seatsAvailable: string
}

interface DateEntry {
  label: string
  start: string
  end: string
}

interface SeminarFormProps {
  seminarId?: string
  instructors: Array<{ id: string; name: string }>
  initial?: {
    title?: string
    slug?: string
    status?: string
    level?: string
    category?: string
    location?: string
    instructorId?: string | null
    coverImageUrl?: string | null
    videoUrl?: string | null
    datesJson?: string
    aboutCourse?: string
    schedule?: string
    whatToBring?: string
    whatToWear?: string
    cancellationPolicy?: string
    ceInfo?: string
    ticketOptions?: Array<{ name: string; description?: string | null; price: number; seatsAvailable?: number | null }>
  }
}

export default function SeminarForm({ seminarId, instructors, initial }: SeminarFormProps) {
  const router = useRouter()
  const isEdit = !!seminarId

  const parsedDates: DateEntry[] = (() => {
    try {
      return JSON.parse(initial?.datesJson ?? '[]')
    } catch {
      return []
    }
  })()

  const [form, setForm] = useState({
    title: initial?.title ?? '',
    status: initial?.status ?? 'draft',
    level: initial?.level ?? '',
    category: initial?.category ?? '',
    location: initial?.location ?? '',
    instructorId: initial?.instructorId ?? '',
    coverImageUrl: initial?.coverImageUrl ?? '',
    videoUrl: initial?.videoUrl ?? '',
    aboutCourse: initial?.aboutCourse ?? '',
    schedule: initial?.schedule ?? '',
    whatToBring: initial?.whatToBring ?? '',
    whatToWear: initial?.whatToWear ?? '',
    cancellationPolicy: initial?.cancellationPolicy ?? '',
    ceInfo: initial?.ceInfo ?? '',
  })

  const videoDetected = form.videoUrl ? parseVideoEmbed(form.videoUrl) : null

  const [dates, setDates] = useState<DateEntry[]>(
    parsedDates.length > 0
      ? parsedDates
      : [{ label: 'Weekend 1', start: '', end: '' }]
  )

  const [tickets, setTickets] = useState<TicketOption[]>(
    initial?.ticketOptions && initial.ticketOptions.length > 0
      ? initial.ticketOptions.map((t) => ({
          name: t.name,
          description: t.description ?? '',
          price: String(t.price),
          seatsAvailable: t.seatsAvailable != null ? String(t.seatsAvailable) : '',
        }))
      : [{ name: '', description: '', price: '', seatsAvailable: '' }]
  )

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const addDate = () =>
    setDates((prev) => [...prev, { label: `Weekend ${prev.length + 1}`, start: '', end: '' }])

  const removeDate = (i: number) =>
    setDates((prev) => prev.filter((_, idx) => idx !== i))

  const updateDate = (i: number, field: keyof DateEntry, value: string) =>
    setDates((prev) => prev.map((d, idx) => (idx === i ? { ...d, [field]: value } : d)))

  const addTicket = () =>
    setTickets((prev) => [...prev, { name: '', description: '', price: '', seatsAvailable: '' }])

  const removeTicket = (i: number) =>
    setTickets((prev) => prev.filter((_, idx) => idx !== i))

  const updateTicket = (i: number, field: keyof TicketOption, value: string) =>
    setTickets((prev) => prev.map((t, idx) => (idx === i ? { ...t, [field]: value } : t)))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const payload = {
      ...form,
      datesJson: JSON.stringify(dates),
      ticketOptions: tickets.map((t) => ({
        name: t.name,
        description: t.description,
        price: parseFloat(t.price) || 0,
        seatsAvailable: t.seatsAvailable ? parseInt(t.seatsAvailable) : null,
      })),
    }

    try {
      const res = await fetch(isEdit ? `/api/seminars/${seminarId}` : '/api/seminars', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Failed to save seminar')
        return
      }

      router.push('/dashboard/seminars')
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
      const res = await fetch(`/api/seminars/${seminarId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      router.push('/dashboard/seminars')
      router.refresh()
    } catch {
      setError('Failed to delete seminar.')
      setSubmitting(false)
    }
  }

  const fieldStyle = { marginBottom: '20px' }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '860px' }}>
      {/* Core fields */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Basic Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }} className="form-grid-2">
          <div className="form-field">
            <label>Title <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="title" type="text" placeholder="e.g. Trager® Level 3" required value={form.title} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Status <span style={{ color: '#1E5F5F' }}>*</span></label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="draft">Draft — admin only</option>
              <option value="approved">Approved — internal, not public</option>
              <option value="published">Published — visible on public site</option>
            </select>
          </div>
          <div className="form-field" style={{ gridColumn: '1 / -1' }}>
            <label>
              URL Slug{' '}
              <span style={{ fontSize: '11px', color: '#aaa', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>
                (auto-generated from title, read-only)
              </span>
            </label>
            <input
              type="text"
              value={isEdit ? (initial?.slug ?? '') : slugify(form.title)}
              readOnly
              style={{ background: '#f0efed', color: '#53616B', cursor: 'default' }}
            />
            <div style={{ fontSize: '12px', color: '#53616B', marginTop: '5px' }}>
              Public URL preview:{' '}
              <span style={{ color: '#1E5F5F', fontFamily: 'monospace' }}>
                /seminars/{isEdit ? (initial?.slug ?? '—') : (slugify(form.title) || '—')}
              </span>
            </div>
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
            <label>Location <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="location" type="text" placeholder="e.g. Seattle, WA" required value={form.location} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Lead Instructor <span style={{ color: '#1E5F5F' }}>*</span></label>
            <select name="instructorId" required value={form.instructorId} onChange={handleChange}>
              <option value="">Select an instructor…</option>
              {instructors.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name}
                </option>
              ))}
            </select>
            {instructors.length === 0 && (
              <div style={{ fontSize: '12px', color: '#c0392b', marginTop: '5px' }}>
                No instructors exist yet — add one under Instructors first.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Media */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Media</h3>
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
          <div style={{ fontSize: '12px', color: '#53616B', marginTop: '5px' }}>
            Embeds on the public seminar detail page.
            {videoDetected && (
              <span style={{ color: videoDetected.type === 'unknown' ? '#c0392b' : '#2e7d32', marginLeft: '6px' }}>
                {videoDetected.type === 'unknown'
                  ? 'Could not detect a video type from this URL.'
                  : `${videoDetected.type === 'mp4' ? 'Direct video file' : videoDetected.type === 'youtube' ? 'YouTube' : 'Vimeo'} detected.`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Dates */}
      <div style={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Dates</h3>
          <button type="button" onClick={addDate} style={styles.addBtn}>+ Add Date</button>
        </div>
        {dates.map((d, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', marginBottom: '12px', alignItems: 'end' }} className="dates-grid">
            <div className="form-field">
              <label>Label</label>
              <input type="text" placeholder="e.g. Weekend 1" value={d.label} onChange={(e) => updateDate(i, 'label', e.target.value)} />
            </div>
            <div className="form-field">
              <label>Start</label>
              <input type="text" placeholder="e.g. April 17, 2026" value={d.start} onChange={(e) => updateDate(i, 'start', e.target.value)} />
            </div>
            <div className="form-field">
              <label>End</label>
              <input type="text" placeholder="e.g. April 19, 2026" value={d.end} onChange={(e) => updateDate(i, 'end', e.target.value)} />
            </div>
            {dates.length > 1 && (
              <button type="button" onClick={() => removeDate(i)} style={styles.removeBtn}>✕</button>
            )}
          </div>
        ))}
      </div>

      {/* Ticket Options */}
      <div style={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Ticket Options</h3>
          <button type="button" onClick={addTicket} style={styles.addBtn}>+ Add Ticket</button>
        </div>
        {tickets.map((t, i) => (
          <div
            key={i}
            style={{ border: '1px solid #C8BDA5', padding: '20px', marginBottom: '12px', background: '#faf9f7', position: 'relative' }}
          >
            <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
              {tickets.length > 1 && (
                <button type="button" onClick={() => removeTicket(i)} style={styles.removeBtn}>✕ Remove</button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }} className="tickets-grid">
              <div className="form-field">
                <label>Name <span style={{ color: '#1E5F5F' }}>*</span></label>
                <input type="text" placeholder="Full Certification Package" required value={t.name} onChange={(e) => updateTicket(i, 'name', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Description</label>
                <input type="text" placeholder="e.g. Both weekends" value={t.description} onChange={(e) => updateTicket(i, 'description', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Price ($) <span style={{ color: '#1E5F5F' }}>*</span></label>
                <input type="number" placeholder="995" min="0" step="0.01" required value={t.price} onChange={(e) => updateTicket(i, 'price', e.target.value)} />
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
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Course Content</h3>
        {[
          { name: 'aboutCourse', label: 'About This Course' },
          { name: 'schedule', label: 'Schedule (one item per line)' },
          { name: 'whatToBring', label: 'What to Bring (one item per line)' },
          { name: 'whatToWear', label: 'What to Wear (one item per line)' },
          { name: 'cancellationPolicy', label: 'Cancellation Policy' },
          { name: 'ceInfo', label: 'CE / Continuing Education Info' },
        ].map((field) => (
          <div key={field.name} className="form-field" style={fieldStyle}>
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
        <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '16px', padding: '10px 14px', background: '#fdf0f0', border: '1px solid #f5c6c6' }}>
          {error}
        </p>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="submit" disabled={submitting} className="btn-teal">
          {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Seminar'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-outline-teal"
          style={{ padding: '14px 24px' }}
        >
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
            Delete Seminar
          </button>
        )}
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this seminar?"
          message="This will permanently delete the seminar and all its ticket options. Existing registrations will also be deleted. This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}

      <style>{`
        @media (max-width: 768px) {
          .form-grid-2 { grid-template-columns: 1fr !important; }
          .dates-grid { grid-template-columns: 1fr 1fr !important; }
          .tickets-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .dates-grid { grid-template-columns: 1fr !important; }
          .tickets-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </form>
  )
}

const styles = {
  section: {
    background: '#FDFAF6',
    border: '1px solid #C8BDA5',
    padding: '28px 28px',
    marginBottom: '24px',
  } as React.CSSProperties,
  sectionTitle: {
    fontFamily: '"Cormorant Garamond", serif',
    fontSize: '20px',
    fontWeight: 500,
    color: '#1E1E1E',
    marginBottom: '20px',
  } as React.CSSProperties,
  addBtn: {
    fontSize: '12px',
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
    color: '#1E5F5F',
    background: 'transparent',
    border: '1px solid #1E5F5F',
    padding: '6px 14px',
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
  } as React.CSSProperties,
  removeBtn: {
    fontSize: '11px',
    color: '#c0392b',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '4px 8px',
    fontFamily: 'Montserrat, sans-serif',
  } as React.CSSProperties,
}
