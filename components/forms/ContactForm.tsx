'use client'

import { useState } from 'react'

export default function ContactForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    reason: '',
    message: '',
  })
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')
    try {
      const res = await fetch('/api/contact', {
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
            fontSize: '22px',
            color: '#1E5F5F',
            marginBottom: '8px',
          }}
        >
          Message Sent
        </h4>
        <p style={{ fontSize: '14px', color: '#53616B', margin: 0 }}>
          Thank you for reaching out. Joseph will be in touch within two business days.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-field" style={{ marginBottom: '16px' }}>
        <label htmlFor="contact-name">Name <span style={{ color: '#1E5F5F' }}>*</span></label>
        <input
          id="contact-name"
          name="name"
          type="text"
          placeholder="Your full name"
          required
          value={form.name}
          onChange={handleChange}
        />
      </div>
      <div className="form-field" style={{ marginBottom: '16px' }}>
        <label htmlFor="contact-email">Email Address <span style={{ color: '#1E5F5F' }}>*</span></label>
        <input
          id="contact-email"
          name="email"
          type="email"
          placeholder="your@email.com"
          required
          value={form.email}
          onChange={handleChange}
        />
      </div>
      <div className="form-field" style={{ marginBottom: '16px' }}>
        <label htmlFor="contact-phone">Phone Number</label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          placeholder="(206) 000-0000"
          value={form.phone}
          onChange={handleChange}
        />
      </div>
      <div className="form-field" style={{ marginBottom: '16px' }}>
        <label htmlFor="contact-reason">Reason for Enquiry <span style={{ color: '#1E5F5F' }}>*</span></label>
        <select
          id="contact-reason"
          name="reason"
          required
          value={form.reason}
          onChange={handleChange}
        >
          <option value="">Select a reason…</option>
          <option value="Psychotherapy">Psychotherapy</option>
          <option value="Manual Therapy">Manual Therapy</option>
          <option value="Workshop Question">Workshop Question</option>
          <option value="General">General</option>
        </select>
      </div>
      <div className="form-field" style={{ marginBottom: '20px' }}>
        <label htmlFor="contact-message">Message <span style={{ color: '#1E5F5F' }}>*</span></label>
        <textarea
          id="contact-message"
          name="message"
          placeholder="How can Joseph help you?"
          required
          value={form.message}
          onChange={handleChange}
        />
      </div>

      {status === 'error' && (
        <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '12px' }}>
          Something went wrong. Please try again or email directly.
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="btn-teal"
        style={{ width: '100%' }}
      >
        {status === 'submitting' ? 'Sending…' : 'Send Message →'}
      </button>
      <p style={{ fontSize: '11px', color: '#53616B', textAlign: 'center', marginTop: '10px' }}>
        * Required fields
      </p>
    </form>
  )
}
