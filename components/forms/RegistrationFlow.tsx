'use client'

import { useState } from 'react'
import Link from 'next/link'
import { parseDates, formatCurrency, formatDate } from '@/lib/utils'

interface TicketOption {
  id: string
  name: string
  description: string
  price: number
  seatsAvailable: number | null
}

interface SeminarData {
  id: string
  title: string
  slug: string
  location: string
  instructor: string
  datesJson: string
  ticketOptions: TicketOption[]
}

interface RegistrationFlowProps {
  seminar: SeminarData
}

type Step = 1 | 2 | 3 | 4

export default function RegistrationFlow({ seminar }: RegistrationFlowProps) {
  const dates = parseDates(seminar.datesJson)
  const dateDisplay = dates[0]
    ? `${formatDate(dates[0].start)}${dates.length > 1 ? ` & ${formatDate(dates[dates.length - 1].end)}` : ''}`
    : ''

  const [step, setStep] = useState<Step>(1)
  const [info, setInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    licenseType: '',
    stateLicense: '',
  })
  const [selectedTicketId, setSelectedTicketId] = useState(
    seminar.ticketOptions[0]?.id ?? ''
  )
  const [quantity, setQuantity] = useState(1)
  const [payment, setPayment] = useState({
    nameOnCard: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
  })
  const [confirmationNumber, setConfirmationNumber] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const selectedTicket =
    seminar.ticketOptions.find((t) => t.id === selectedTicketId) ??
    seminar.ticketOptions[0]

  const totalAmount = selectedTicket ? selectedTicket.price * quantity : 0

  // Max lengths are enforced here (post-filter) rather than via the input's
  // `maxLength` attribute, which truncates the raw pre-filter value — a
  // pasted/autofilled string mixing letters and digits (e.g. "abc2065550142")
  // could otherwise lose trailing digits before the letters are stripped.
  const NUMERIC_ONLY_INFO_FIELDS: Record<string, number> = { phone: 15, zip: 10 }
  const NUMERIC_ONLY_PAYMENT_FIELDS: Record<string, number> = { cardNumber: 16, cvc: 4 }

  const handleInfoChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    const maxLen = NUMERIC_ONLY_INFO_FIELDS[name]
    const nextValue = maxLen ? value.replace(/\D/g, '').slice(0, maxLen) : value
    setInfo((prev) => ({ ...prev, [name]: nextValue }))
  }

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    let nextValue = value
    const maxLen = NUMERIC_ONLY_PAYMENT_FIELDS[name]
    if (maxLen) {
      nextValue = value.replace(/\D/g, '').slice(0, maxLen)
    } else if (name === 'expiry') {
      nextValue = value.replace(/[^\d\s/]/g, '').slice(0, 7)
    }
    setPayment((prev) => ({ ...prev, [name]: nextValue }))
  }

  const handleCompleteRegistration = async () => {
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seminarId: seminar.id,
          ticketOptionId: selectedTicketId,
          quantity,
          totalAmount,
          ...info,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Registration failed')
      }
      const data = await res.json()
      setConfirmationNumber(data.confirmationNumber)
      setStep(4)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const steps = [
    { num: 1, label: 'Your Information' },
    { num: 2, label: 'Ticket Selection' },
    { num: 3, label: 'Payment' },
    { num: 4, label: 'Confirmation' },
  ]

  if (step === 4) {
    return (
      <div className="reg-shell">
        <div className="reg-header">
          <div className="reg-header-inner">
            <h1 style={{ marginBottom: '8px' }}>Registration Complete</h1>
            <p>
              {seminar.title} · {dateDisplay} · {seminar.location}
            </p>
          </div>
        </div>
        <div className="therapy-form-card reg-confirm-box">
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>✅</div>
          <h2 style={{ marginBottom: '12px' }}>You&apos;re Registered!</h2>
          <p style={{ marginBottom: '28px' }}>
            Thank you for registering for {seminar.title}. A confirmation has been recorded
            with all course details.
          </p>
          <div style={{ borderTop: '1px solid rgba(30,95,95,.14)', paddingTop: '18px', textAlign: 'left' }}>
            {[
              ['Workshop', seminar.title],
              ['Dates', dateDisplay],
              ['Location', seminar.location],
              ['Ticket', selectedTicket?.name ?? ''],
              ['Quantity', String(quantity)],
              ['Amount', formatCurrency(totalAmount)],
              ['Confirmation #', confirmationNumber],
            ].map(([label, value]) => (
              <div key={label} className="reg-confirm-row">
                <span style={{ color: '#53616B' }}>{label}</span>
                <span style={{ color: '#3D4852', fontWeight: 700 }}>{value}</span>
              </div>
            ))}
          </div>
          <Link href="/seminars" className="btn" style={{ marginTop: '26px', width: '100%' }}>
            Browse More Courses
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="reg-shell">
      {/* Header */}
      <div className="reg-header">
        <div className="reg-header-inner">
          <Link href={`/seminars/${seminar.slug}`} className="back-link">
            ← Back to Workshop Details
          </Link>
          <h1 style={{ marginBottom: '8px' }}>Complete Your Registration</h1>
          <p>
            {seminar.title} · {dateDisplay} · {seminar.location}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="reg-stepper">
        {steps.map((s) => (
          <div
            key={s.num}
            className={`reg-step${step === s.num ? ' is-current' : ''}${step > s.num ? ' is-done' : ''}`}
          >
            <div className="reg-step-dot">{step > s.num ? '✓' : s.num}</div>
            {s.label}
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="reg-body">
        <div>
          {/* Step 1: Your Information */}
          {step === 1 && (
            <div className="therapy-form-card reg-panel">
              <h3>Your Information</h3>
              <div className="form-grid-2" style={{ marginBottom: '16px' }}>
                <div className="form-field">
                  <label htmlFor="reg-firstName">First Name <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-firstName" name="firstName" type="text" placeholder="e.g. Sarah" required value={info.firstName} onChange={handleInfoChange} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-lastName">Last Name <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-lastName" name="lastName" type="text" placeholder="e.g. Mitchell" required value={info.lastName} onChange={handleInfoChange} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-email">Email Address <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-email" name="email" type="email" placeholder="sarah@example.com" required value={info.email} onChange={handleInfoChange} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-phone">Cell Phone Number <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-phone" name="phone" type="tel" inputMode="numeric" pattern="[0-9]*" placeholder="5550000000" required value={info.phone} onChange={handleInfoChange} />
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: '16px' }}>
                <label htmlFor="reg-address">Address <span style={{ color: '#1E5F5F' }}>*</span></label>
                <input id="reg-address" name="address" type="text" placeholder="123 Main St" required value={info.address} onChange={handleInfoChange} />
              </div>
              <div className="form-grid-2" style={{ marginBottom: '16px' }}>
                <div className="form-field">
                  <label htmlFor="reg-city">City <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-city" name="city" type="text" placeholder="e.g. Seattle" required value={info.city} onChange={handleInfoChange} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-state">State <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-state" name="state" type="text" placeholder="e.g. WA" required value={info.state} onChange={handleInfoChange} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-zip">Zip Code <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-zip" name="zip" type="text" inputMode="numeric" pattern="[0-9]*" placeholder="e.g. 98101" required value={info.zip} onChange={handleInfoChange} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-licenseType">License / Credential Type</label>
                  <select id="reg-licenseType" name="licenseType" value={info.licenseType} onChange={handleInfoChange}>
                    <option value="">Select…</option>
                    <option value="LMP">LMP: Licensed Massage Practitioner</option>
                    <option value="PT">PT: Physical Therapist</option>
                    <option value="LMHC">LMHC: Licensed Mental Health Counselor</option>
                    <option value="Other Licensed">Other Licensed Healthcare Provider</option>
                    <option value="Student">Student / Not Yet Licensed</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="reg-stateLicense">State of License</label>
                  <select id="reg-stateLicense" name="stateLicense" value={info.stateLicense} onChange={handleInfoChange}>
                    <option value="">Select…</option>
                    <option value="WA">Washington (WA)</option>
                    <option value="OR">Oregon (OR)</option>
                    <option value="CA">California (CA)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <button
                className="btn-teal"
                onClick={() => {
                  if (
                    !info.firstName ||
                    !info.lastName ||
                    !info.email ||
                    !info.phone ||
                    !info.address ||
                    !info.city ||
                    !info.state ||
                    !info.zip
                  )
                    return
                  setStep(2)
                }}
                style={{ marginTop: '8px' }}
              >
                Continue to Ticket Selection →
              </button>
            </div>
          )}

          {/* Step 2: Ticket Selection */}
          {step === 2 && (
            <div className="therapy-form-card reg-panel">
              <h3>Ticket Selection</h3>
              <p style={{ fontSize: '12px', marginBottom: '16px' }}>
                {seminar.title} · {dateDisplay} · {seminar.location}
              </p>
              {seminar.ticketOptions.map((ticket) => (
                <div key={ticket.id} onClick={() => setSelectedTicketId(ticket.id)} className="reg-ticket-row">
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#3D4852', marginBottom: '2px' }}>
                      <input
                        type="radio"
                        name="ticket-select"
                        checked={selectedTicketId === ticket.id}
                        onChange={() => setSelectedTicketId(ticket.id)}
                        style={{ marginRight: '8px' }}
                      />
                      {ticket.name}
                    </div>
                    {ticket.description && (
                      <div style={{ fontSize: '12px', paddingLeft: '20px' }}>{ticket.description}</div>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {selectedTicketId === ticket.id && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button
                          onClick={(e) => { e.stopPropagation(); setQuantity(Math.max(1, quantity - 1)) }}
                          className="reg-qty-btn"
                        >
                          −
                        </button>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: '#1E1E1E', minWidth: '20px', textAlign: 'center' }}>
                          {quantity}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); setQuantity(quantity + 1) }}
                          className="reg-qty-btn"
                        >
                          +
                        </button>
                      </div>
                    )}
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#1E5F5F', minWidth: '60px', textAlign: 'right' }}>
                      {formatCurrency(ticket.price)}
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button className="btn-outline-teal" onClick={() => setStep(1)} style={{ padding: '12px 24px' }}>
                  ← Back
                </button>
                <button className="btn-teal" onClick={() => setStep(3)} disabled={!selectedTicketId}>
                  Continue to Payment →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="therapy-form-card reg-panel">
              <h3>Payment Details</h3>
              <div className="reg-notice">
                <strong>Demo mode:</strong> No actual payment will be processed. Enter any
                values to complete your registration.
              </div>
              <div style={{ marginBottom: '16px' }}>
                <div className="form-field">
                  <label htmlFor="reg-nameOnCard">Name on Card <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input
                    id="reg-nameOnCard"
                    name="nameOnCard"
                    type="text"
                    placeholder="Sarah Mitchell"
                    value={payment.nameOnCard}
                    onChange={handlePaymentChange}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <div className="form-field">
                  <label htmlFor="reg-cardNumber">Card Number <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input
                    id="reg-cardNumber"
                    name="cardNumber"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="•••• •••• •••• ••••"
                    value={payment.cardNumber}
                    onChange={handlePaymentChange}
                  />
                </div>
              </div>
              <div className="form-grid-2" style={{ marginBottom: '24px' }}>
                <div className="form-field">
                  <label htmlFor="reg-expiry">Expiry <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input
                    id="reg-expiry"
                    name="expiry"
                    type="text"
                    inputMode="numeric"
                    placeholder="MM / YY"
                    value={payment.expiry}
                    onChange={handlePaymentChange}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-cvc">CVC <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input
                    id="reg-cvc"
                    name="cvc"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="•••"
                    value={payment.cvc}
                    onChange={handlePaymentChange}
                  />
                </div>
              </div>

              {error && (
                <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '12px' }}>{error}</p>
              )}

              <button
                className="btn-teal"
                onClick={handleCompleteRegistration}
                disabled={submitting}
                style={{ width: '100%' }}
              >
                {submitting
                  ? 'Processing…'
                  : `Complete Registration & Pay ${formatCurrency(totalAmount)} →`}
              </button>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '12px',
                  fontSize: '11px',
                  color: '#53616B',
                  justifyContent: 'center',
                }}
              >
                🔒 Secure checkout
              </div>

              <div className="reg-notice" style={{ marginTop: '20px', marginBottom: 0 }}>
                <strong style={{ color: '#3D4852' }}>Cancellation Policy:</strong> Full
                refund 30+ days before. 50% refund 14–29 days before. No refund within 14
                days; transfers available.
              </div>

              <button
                className="btn-outline-teal"
                onClick={() => setStep(2)}
                style={{ marginTop: '16px', padding: '10px 20px', fontSize: '11px' }}
              >
                ← Back
              </button>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="therapy-form-card reg-summary">
          <div style={{ fontFamily: 'var(--font-display), serif', fontSize: '20px', fontWeight: 700, color: '#1E1E1E', marginBottom: '4px' }}>
            Order Summary
          </div>
          <div style={{ fontSize: '12px' }}>
            {seminar.title} · {seminar.location}
          </div>
          <div style={{ height: '1px', background: 'rgba(30,95,95,.14)', margin: '20px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px' }}>
            <span style={{ maxWidth: '180px', lineHeight: 1.4 }}>
              {selectedTicket?.name} × {quantity}
            </span>
            <span style={{ fontWeight: 700, color: '#3D4852' }}>
              {formatCurrency(selectedTicket?.price ?? 0)}
            </span>
          </div>
          <div style={{ fontSize: '12px', marginBottom: '12px' }}>{dateDisplay}</div>
          <div style={{ height: '1px', background: 'rgba(30,95,95,.14)', margin: '16px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px' }}>
            <span>Subtotal</span>
            <span style={{ fontWeight: 700, color: '#3D4852' }}>{formatCurrency(totalAmount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '16px' }}>
            <span>Processing Fee</span>
            <span style={{ fontWeight: 700, color: '#3D4852' }}>$0</span>
          </div>
          <div className="reg-summary-total">
            <span style={{ fontSize: '13px', color: '#3D4852', fontWeight: 700 }}>Total Due Today</span>
            <strong>{formatCurrency(totalAmount)}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}
