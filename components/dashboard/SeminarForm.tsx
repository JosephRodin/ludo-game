'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import { parseVideoEmbed } from '@/lib/video'
import DeleteConfirmModal from './DeleteConfirmModal'
import ImageUpload from './ImageUpload'
import RichTextarea from './RichTextarea'
import CouponPanel, { type CouponSummary } from './CouponPanel'
import { CUSTOM_SECTION_STYLES, newSectionId, parseCustomSections, type CustomSection } from '@/lib/customSections'

interface TicketOption {
  id?: string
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

interface TemplateOption {
  id: string
  name: string
  level: string | null
  category: string | null
  location: string | null
  coverImageUrl: string | null
  videoUrl: string | null
  aboutCourse: string | null
  schedule: string | null
  whatToBring: string | null
  whatToWear: string | null
  cancellationPolicy: string | null
  ceInfo: string | null
  organizer?: string | null
  classCategories?: string | null
  galleryImagesJson: string
  ticketOptionsJson: string
}

interface SeminarFormProps {
  seminarId?: string
  instructors: Array<{ id: string; name: string }>
  templates?: TemplateOption[]
  initialTemplateId?: string
  coupons?: CouponSummary[]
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
    galleryImagesJson?: string | null
    datesJson?: string
    aboutCourse?: string
    schedule?: string
    whatToBring?: string
    whatToWear?: string
    cancellationPolicy?: string
    ceInfo?: string
    organizer?: string | null
    externalRegistrationUrl?: string | null
    classCategories?: string | null
    customSectionsJson?: string
    ticketOptions?: Array<{ id?: string; name: string; description?: string | null; price: number; seatsAvailable?: number | null }>
  }
}

export default function SeminarForm({ seminarId, instructors, templates = [], initialTemplateId, coupons = [], initial }: SeminarFormProps) {
  const router = useRouter()
  const isEdit = !!seminarId

  const templateToApply = !isEdit && initialTemplateId ? templates.find((t) => t.id === initialTemplateId) : undefined

  const parseJsonArray = (json: string | null | undefined): unknown[] => {
    try {
      const arr = JSON.parse(json ?? '[]')
      return Array.isArray(arr) ? arr : []
    } catch {
      return []
    }
  }

  const templateGallery = (t: TemplateOption): string[] => {
    const g = parseJsonArray(t.galleryImagesJson) as string[]
    return [g[0] ?? '', g[1] ?? '', g[2] ?? '']
  }

  const templateTickets = (t: TemplateOption): TicketOption[] => {
    const arr = parseJsonArray(t.ticketOptionsJson) as Array<{
      name: string
      description?: string | null
      price: number
      seatsAvailable?: number | null
    }>
    return arr.length > 0
      ? arr.map((tk) => ({
          name: tk.name,
          description: tk.description ?? '',
          price: String(tk.price),
          seatsAvailable: tk.seatsAvailable != null ? String(tk.seatsAvailable) : '',
        }))
      : [{ name: '', description: '', price: '', seatsAvailable: '' }]
  }

  const parsedDates: DateEntry[] = (() => {
    try {
      return JSON.parse(initial?.datesJson ?? '[]')
    } catch {
      return []
    }
  })()

  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplateId ?? '')

  const [form, setForm] = useState({
    title: initial?.title ?? (templateToApply ? templateToApply.name : ''),
    status: initial?.status ?? 'draft',
    level: initial?.level ?? templateToApply?.level ?? '',
    category: initial?.category ?? templateToApply?.category ?? '',
    location: initial?.location ?? templateToApply?.location ?? '',
    instructorId: initial?.instructorId ?? '',
    coverImageUrl: initial?.coverImageUrl ?? templateToApply?.coverImageUrl ?? '',
    videoUrl: initial?.videoUrl ?? templateToApply?.videoUrl ?? '',
    aboutCourse: initial?.aboutCourse ?? templateToApply?.aboutCourse ?? '',
    schedule: initial?.schedule ?? templateToApply?.schedule ?? '',
    whatToBring: initial?.whatToBring ?? templateToApply?.whatToBring ?? '',
    whatToWear: initial?.whatToWear ?? templateToApply?.whatToWear ?? '',
    cancellationPolicy: initial?.cancellationPolicy ?? templateToApply?.cancellationPolicy ?? '',
    ceInfo: initial?.ceInfo ?? templateToApply?.ceInfo ?? '',
    organizer: initial?.organizer ?? '',
    externalRegistrationUrl: initial?.externalRegistrationUrl ?? '',
    classCategories: initial?.classCategories ?? '',
  })

  const videoDetected = form.videoUrl ? parseVideoEmbed(form.videoUrl) : null

  const parsedGallery: string[] = (() => {
    try {
      const arr = JSON.parse(initial?.galleryImagesJson ?? '[]')
      return Array.isArray(arr) ? arr : []
    } catch {
      return []
    }
  })()

  const [galleryImages, setGalleryImages] = useState<string[]>(
    initial?.galleryImagesJson
      ? [parsedGallery[0] ?? '', parsedGallery[1] ?? '', parsedGallery[2] ?? '']
      : templateToApply
        ? templateGallery(templateToApply)
        : ['', '', '']
  )

  const [dates, setDates] = useState<DateEntry[]>(
    parsedDates.length > 0
      ? parsedDates
      : [{ label: 'Weekend 1', start: '', end: '' }]
  )

  const [customSections, setCustomSections] = useState<CustomSection[]>(parseCustomSections(initial?.customSectionsJson))

  const addSection = () =>
    setCustomSections((prev) => [...prev, { id: newSectionId(), title: '', style: 'text', body: '' }])
  const updateSection = (id: string, patch: Partial<CustomSection>) =>
    setCustomSections((prev) => prev.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)))
  const removeSection = (id: string) => setCustomSections((prev) => prev.filter((sec) => sec.id !== id))
  const moveSection = (id: string, dir: -1 | 1) =>
    setCustomSections((prev) => {
      const i = prev.findIndex((sec) => sec.id === id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= prev.length) return prev
      const next = [...prev]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })

  const [tickets, setTickets] = useState<TicketOption[]>(
    initial?.ticketOptions && initial.ticketOptions.length > 0
      ? initial.ticketOptions.map((t) => ({
          id: t.id,
          name: t.name,
          description: t.description ?? '',
          price: String(t.price),
          seatsAvailable: t.seatsAvailable != null ? String(t.seatsAvailable) : '',
        }))
      : templateToApply
        ? templateTickets(templateToApply)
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

  const applyTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId)
    const t = templates.find((tpl) => tpl.id === templateId)
    if (!t) return
    setForm((prev) => ({
      ...prev,
      title: t.name,
      level: t.level ?? '',
      category: t.category ?? '',
      location: t.location ?? '',
      coverImageUrl: t.coverImageUrl ?? '',
      videoUrl: t.videoUrl ?? '',
      aboutCourse: t.aboutCourse ?? '',
      schedule: t.schedule ?? '',
      whatToBring: t.whatToBring ?? '',
      whatToWear: t.whatToWear ?? '',
      cancellationPolicy: t.cancellationPolicy ?? '',
      ceInfo: t.ceInfo ?? '',
    }))
    setGalleryImages(templateGallery(t))
    setTickets(templateTickets(t))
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
      galleryImagesJson: JSON.stringify(galleryImages.filter(Boolean)),
      datesJson: JSON.stringify(dates),
      customSectionsJson: JSON.stringify(customSections.filter((sec) => sec.title.trim() || sec.body.trim())),
      ticketOptions: tickets.map((t) => ({
        id: t.id,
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

  return (
    <form onSubmit={handleSubmit} className="dash-form" style={{ maxWidth: '860px' }}>
      {/* Start from a template */}
      {!isEdit && templates.length > 0 && (
        <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
          <h3 className="dash-form-section-title">Start from a Template</h3>
          <div style={{ fontSize: '12px', color: '#53616B', marginTop: '-8px', marginBottom: '16px' }}>
            Pre-fills the content below from a saved template (e.g. Trager Level 1). You can still
            edit anything before creating the workshop.
          </div>
          <div className="form-field">
            <label>Template</label>
            <select value={selectedTemplateId} onChange={(e) => applyTemplate(e.target.value)}>
              <option value="">Start blank…</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Core fields */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Basic Information</h3>
        <div className="dash-form-grid" style={{ marginBottom: '16px' }}>
          <div className="form-field">
            <label>Title <span style={{ color: '#1E5F5F' }}>*</span></label>
            <input name="title" type="text" placeholder="e.g. Trager® Level 3" required value={form.title} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label>Status <span style={{ color: '#1E5F5F' }}>*</span></label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="draft">Draft: admin only</option>
              <option value="approved">Approved: internal, not public</option>
              <option value="published">Published: visible on public site</option>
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
                /seminars/{isEdit ? (initial?.slug ?? '-') : (slugify(form.title) || '-')}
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
                No instructors exist yet. Add one under Instructors first.
              </div>
            )}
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
          <div style={{ fontSize: '12px', color: '#53616B', marginTop: '5px' }}>
            Embeds on the public workshop detail page.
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

      {/* Gallery Images */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Gallery Images</h3>
        <div style={{ fontSize: '12px', color: '#53616B', marginTop: '-8px', marginBottom: '16px' }}>
          Shown as a three-image row on the workshop page, above &ldquo;About This Course&rdquo;. Leave slots empty to skip.
        </div>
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

      {/* Dates */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 className="dash-form-section-title" style={{ margin: 0 }}>Dates</h3>
          <button type="button" onClick={addDate} className="dash-btn dash-btn-outline dash-btn-sm">+ Add Date</button>
        </div>
        {dates.map((d, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', marginBottom: '12px', alignItems: 'end' }} className="dates-grid">
            <div className="form-field">
              <label>Label</label>
              <input type="text" placeholder="e.g. Weekend 1" value={d.label} onChange={(e) => updateDate(i, 'label', e.target.value)} />
            </div>
            <div className="form-field">
              <label>Start</label>
              <input type="text" placeholder="e.g. November 12 @ 9:30 am" value={d.start} onChange={(e) => updateDate(i, 'start', e.target.value)} />
            </div>
            <div className="form-field">
              <label>End</label>
              <input type="text" placeholder="e.g. November 15 @ 5:00 pm" value={d.end} onChange={(e) => updateDate(i, 'end', e.target.value)} />
            </div>
            {dates.length > 1 && (
              <button type="button" onClick={() => removeDate(i)} className="dash-btn dash-btn-danger dash-btn-sm" aria-label="Remove date">✕</button>
            )}
          </div>
        ))}
      </div>

      {/* Ticket Options */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 className="dash-form-section-title" style={{ margin: 0 }}>Ticket Options</h3>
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
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Course Content</h3>
        <div style={{ fontSize: '12px', color: '#53616B', marginTop: '-8px', marginBottom: '16px' }}>
          Use the <strong>B</strong>, <em>I</em> and Link buttons to format selected text. A blank line starts a
          new paragraph.
        </div>
        {[
          { name: 'aboutCourse', label: 'About This Course', rich: true, height: '200px' },
          { name: 'schedule', label: 'Course Schedule (one item per line)', rich: true, height: '120px' },
          { name: 'whatToBring', label: 'What to Bring (one item per line)', rich: false, height: '100px' },
          { name: 'whatToWear', label: 'What to Wear (one item per line)', rich: false, height: '100px' },
          { name: 'cancellationPolicy', label: 'Cancellation Policy', rich: true, height: '100px' },
          { name: 'ceInfo', label: 'Continuing Education Credits', rich: true, height: '80px' },
        ].map((field) => (
          <div key={field.name} className="form-field" style={{ marginBottom: '20px' }}>
            <label>{field.label}</label>
            {field.rich ? (
              <RichTextarea
                name={field.name}
                placeholder={field.label}
                value={form[field.name as keyof typeof form] as string}
                onChange={(v) => setForm((prev) => ({ ...prev, [field.name]: v }))}
                minHeight={field.height}
              />
            ) : (
              <textarea
                name={field.name}
                placeholder={field.label}
                value={form[field.name as keyof typeof form] as string}
                onChange={handleChange}
                style={{ minHeight: field.height }}
              />
            )}
          </div>
        ))}
        <div className="dash-form-grid">
          <div className="form-field">
            <label>Organizer</label>
            <input name="organizer" type="text" placeholder="e.g. Roger Tolle" value={form.organizer} onChange={handleChange} />
            <p style={{ fontSize: '12px', color: '#53616B', marginTop: '6px' }}>
              Who produces this workshop. Shown in the Details block at the bottom of the page. Leave blank when you are the organizer.
            </p>
          </div>
          <div className="form-field">
            <label>External registration link</label>
            <input
              name="externalRegistrationUrl"
              type="url"
              placeholder="https://organizer-site.com/register"
              value={form.externalRegistrationUrl}
              onChange={handleChange}
            />
            <p style={{ fontSize: '12px', color: '#53616B', marginTop: '6px' }}>
              Optional. If another organizer takes registration and payment on their own site, paste that link. The Register
              button will send people there instead of this site's checkout. Leave blank to use this site's checkout.
            </p>
          </div>
          <div className="form-field">
            <label>Class Categories</label>
            <input name="classCategories" type="text" placeholder="e.g. Mentastics, Trager" value={form.classCategories} onChange={handleChange} />
            <p style={{ fontSize: '12px', color: '#53616B', marginTop: '6px' }}>Comma-separated. Shown in the Details block.</p>
          </div>
        </div>
      </div>

      {/* Custom sections */}
      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 className="dash-form-section-title" style={{ margin: 0 }}>Custom Sections</h3>
          <button type="button" onClick={addSection} className="dash-btn dash-btn-outline dash-btn-sm">+ Add Section</button>
        </div>
        <p style={{ fontSize: '12px', color: '#53616B', margin: '0 0 16px' }}>
          Add your own dedicated sections (for example &ldquo;Discounts&rdquo;, &ldquo;Accommodation&rdquo; or &ldquo;FAQ&rdquo;).
          They appear on the workshop page after the sections above, in the order shown here.
        </p>
        {customSections.length === 0 && (
          <p style={{ fontSize: '13px', color: '#53616B' }}>No custom sections yet.</p>
        )}
        {customSections.map((sec, i) => (
          <div
            key={sec.id}
            style={{
              border: '1px solid rgba(30, 95, 95, 0.14)',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '12px',
              background: 'rgba(122, 158, 126, 0.06)',
            }}
          >
            <div className="dash-form-grid" style={{ marginBottom: '14px' }}>
              <div className="form-field">
                <label>Section heading</label>
                <input type="text" placeholder="e.g. Accommodation" value={sec.title} onChange={(e) => updateSection(sec.id, { title: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Style</label>
                <select value={sec.style} onChange={(e) => updateSection(sec.id, { style: e.target.value as CustomSection['style'] })}>
                  {CUSTOM_SECTION_STYLES.map((st) => (
                    <option key={st.value} value={st.value}>{st.label}: {st.hint}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-field" style={{ marginBottom: '14px' }}>
              <label>{sec.style === 'list' ? 'Items (one per line)' : 'Content'}</label>
              <RichTextarea
                value={sec.body}
                onChange={(v) => updateSection(sec.id, { body: v })}
                placeholder={sec.style === 'list' ? 'One item per line' : 'Write the section text'}
                minHeight="110px"
              />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" onClick={() => moveSection(sec.id, -1)} disabled={i === 0}>↑ Move up</button>
              <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" onClick={() => moveSection(sec.id, 1)} disabled={i === customSections.length - 1}>↓ Move down</button>
              <button type="button" className="dash-btn dash-btn-danger dash-btn-sm" style={{ marginLeft: 'auto' }} onClick={() => removeSection(sec.id)}>✕ Remove section</button>
            </div>
          </div>
        ))}
      </div>

      {/* Coupons for this workshop */}
      {isEdit ? (
        <CouponPanel
          seminarId={seminarId!}
          coupons={coupons}
          ticketOptions={(initial?.ticketOptions ?? []).filter((t) => !!t.id).map((t) => ({ id: t.id as string, name: t.name, price: t.price }))}
        />
      ) : (
        <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
          <h3 className="dash-form-section-title">Coupons</h3>
          <p style={{ fontSize: '13px', color: '#53616B', margin: 0 }}>
            Save the workshop first, then come back to add coupon codes for it.
          </p>
        </div>
      )}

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
          {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Workshop'}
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
            Delete Workshop
          </button>
        )}
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <DeleteConfirmModal
          title="Delete this workshop?"
          message="This will permanently delete the workshop and all its ticket options. Existing registrations will also be deleted. This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          confirming={submitting}
        />
      )}

      <style>{`
        @media (max-width: 768px) {
          .dates-grid { grid-template-columns: 1fr 1fr !important; }
          .tickets-grid { grid-template-columns: 1fr 1fr !important; }
          .gallery-grid { grid-template-columns: 1fr 1fr !important; }
          .dates-grid > button { justify-self: start; }
        }
        @media (max-width: 480px) {
          .dates-grid { grid-template-columns: 1fr !important; }
          .tickets-grid { grid-template-columns: 1fr !important; }
          .gallery-grid { grid-template-columns: 1fr !important; }
          .ticket-row { padding-top: 52px !important; }
        }
      `}</style>
    </form>
  )
}
