'use client'

import { useState } from 'react'

interface AppointmentFormProps {
  defaultService?: string
}

export default function AppointmentForm({ defaultService = 'Psychotherapy' }: AppointmentFormProps) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    serviceRequested: defaultService,
    preferredDate: '',
    preferredTime: '',
    notes: '',
  })
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '40px 20px',
          background: '#D8EBD9',
          border: '1px solid #A8C9AB',
        }}
      >
        <div style={{ fontSize: '32px', marginBottom: '16px' }}>✓</div>
        <h4
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '24px',
            color: '#1E5F5F',
            marginBottom: '8px',
          }}
        >
          Request Received
        </h4>
        <p style={{ fontSize: '14px', color: '#53616B', margin: 0 }}>
          Thank you. Joseph will be in touch within two business days.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }} className="form-grid-2">
        <div className="form-field">
          <label htmlFor="appt-first-name">First Name <span style={{ color: '#1E5F5F' }}>*</span></label>
          <input
            id="appt-first-name"
            name="firstName"
            type="text"
            placeholder="First name"
            required
            value={form.firstName}
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="appt-last-name">Last Name <span style={{ color: '#1E5F5F' }}>*</span></label>
          <input
            id="appt-last-name"
            name="lastName"
            type="text"
            placeholder="Last name"
            required
            value={form.lastName}
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="appt-email">Email Address <span style={{ color: '#1E5F5F' }}>*</span></label>
          <input
            id="appt-email"
            name="email"
            type="email"
            placeholder="your@email.com"
            required
            value={form.email}
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="appt-phone">Phone Number <span style={{ color: '#1E5F5F' }}>*</span></label>
          <input
            id="appt-phone"
            name="phone"
            type="tel"
            placeholder="(206) 000-0000"
            required
            value={form.phone}
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="appt-service">Service Type <span style={{ color: '#1E5F5F' }}>*</span></label>
          <select
            id="appt-service"
            name="serviceRequested"
            required
            value={form.serviceRequested}
            onChange={handleChange}
          >
            <option value="Psychotherapy">Psychotherapy</option>
            <option value="Manual Therapy">Manual Therapy</option>
            <option value="Trager Session">Trager Session</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="appt-date">Preferred Date</label>
          <input
            id="appt-date"
            name="preferredDate"
            type="date"
            value={form.preferredDate}
            onChange={handleChange}
          />
        </div>
      </div>
      <div className="form-field" style={{ marginBottom: '16px' }}>
        <label htmlFor="appt-time">Preferred Time</label>
        <input
          id="appt-time"
          name="preferredTime"
          type="text"
          placeholder="e.g. Weekday mornings, Tuesday afternoons"
          value={form.preferredTime}
          onChange={handleChange}
        />
      </div>
      <div className="form-field" style={{ marginBottom: '20px' }}>
        <label htmlFor="appt-notes">Notes (optional)</label>
        <textarea
          id="appt-notes"
          name="notes"
          placeholder="Anything you'd like Joseph to know before your first session"
          value={form.notes}
          onChange={handleChange}
        />
      </div>

      {status === 'error' && (
        <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '12px' }}>
          Something went wrong. Please try again or email Joseph directly.
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="btn-teal"
        style={{ marginTop: '8px' }}
      >
        {status === 'submitting' ? 'Sending…' : 'Send Booking Request →'}
      </button>
      <p style={{ fontSize: '12px', color: '#53616B', marginTop: '12px' }}>
        * Required fields. Your information is kept strictly confidential.
      </p>

      <style>{`
        @media (max-width: 768px) {
          .form-grid-2 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </form>
  )
}
