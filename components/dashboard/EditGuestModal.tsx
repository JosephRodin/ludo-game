'use client'

import { useState } from 'react'

interface GuestData {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  licenseType: string | null
  stateLicense: string | null
}

interface Props {
  guest: GuestData
  onClose: () => void
  onSaved: () => void
}

export default function EditGuestModal({ guest, onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    firstName: guest.firstName,
    lastName: guest.lastName,
    email: guest.email,
    phone: guest.phone,
    licenseType: guest.licenseType ?? '',
    stateLicense: guest.stateLicense ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    const nextValue = name === 'phone' ? value.replace(/\D/g, '').slice(0, 15) : value
    setForm((prev) => ({ ...prev, [name]: nextValue }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/guests/${guest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save guest')
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dash-modal-backdrop">
      <form onSubmit={handleSubmit} className="dash-modal" style={{ maxWidth: '480px' }}>
        <h3>Edit Guest</h3>
        <p>Update this guest&apos;s contact and license info.</p>

        <div className="form-grid-2" style={{ marginBottom: '16px' }}>
          <div className="form-field">
            <label htmlFor="guest-edit-firstName">First Name</label>
            <input id="guest-edit-firstName" name="firstName" type="text" required value={form.firstName} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label htmlFor="guest-edit-lastName">Last Name</label>
            <input id="guest-edit-lastName" name="lastName" type="text" required value={form.lastName} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label htmlFor="guest-edit-email">Email Address</label>
            <input id="guest-edit-email" name="email" type="email" required value={form.email} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label htmlFor="guest-edit-phone">Phone Number</label>
            <input id="guest-edit-phone" name="phone" type="tel" inputMode="numeric" pattern="[0-9]*" required value={form.phone} onChange={handleChange} />
          </div>
          <div className="form-field">
            <label htmlFor="guest-edit-licenseType">License / Credential Type</label>
            <select id="guest-edit-licenseType" name="licenseType" value={form.licenseType} onChange={handleChange}>
              <option value="">Select…</option>
              <option value="LMP">LMP: Licensed Massage Practitioner</option>
              <option value="PT">PT: Physical Therapist</option>
              <option value="LMHC">LMHC: Licensed Mental Health Counselor</option>
              <option value="Other Licensed">Other Licensed Healthcare Provider</option>
              <option value="Student">Student / Not Yet Licensed</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="guest-edit-stateLicense">State of License</label>
            <select id="guest-edit-stateLicense" name="stateLicense" value={form.stateLicense} onChange={handleChange}>
              <option value="">Select…</option>
              <option value="WA">Washington (WA)</option>
              <option value="OR">Oregon (OR)</option>
              <option value="CA">California (CA)</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {error && (
          <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '16px' }}>{error}</p>
        )}

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button type="submit" disabled={saving} className="dash-btn dash-btn-primary">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          <button type="button" onClick={onClose} className="dash-btn dash-btn-outline">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
