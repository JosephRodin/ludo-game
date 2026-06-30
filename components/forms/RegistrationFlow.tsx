'use client'

import { useState } from 'react'
import Link from 'next/link'
import { parseDates, formatCurrency } from '@/lib/utils'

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
    ? `${dates[0].start}${dates.length > 1 ? ` & ${dates[dates.length - 1].end}` : ''}`
    : ''

  const [step, setStep] = useState<Step>(1)
  const [info, setInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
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

  const handleInfoChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setInfo((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPayment((prev) => ({ ...prev, [e.target.name]: e.target.value }))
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
      <div style={{ background: '#D4C4A8', minHeight: '100vh', padding: '0 0 80px' }}>
        {/* Header */}
        <div
          style={{
            background: '#FDFAF6',
            borderBottom: '1px solid #C8BDA5',
            padding: '120px 10vw 48px',
          }}
        >
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '38px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '8px',
            }}
          >
            Registration Complete
          </h1>
          <p style={{ fontSize: '14px', color: '#53616B' }}>
            {seminar.title} · {dateDisplay} · {seminar.location}
          </p>
        </div>
        <div style={{ padding: '0 10vw' }}>
          <div
            style={{
              background: '#FDFAF6',
              border: '1px solid #A8C9AB',
              padding: '56px',
              textAlign: 'center',
              maxWidth: '600px',
              margin: '80px auto',
            }}
            className="confirm-box"
          >
            <div style={{ fontSize: '48px', marginBottom: '24px' }}>✅</div>
            <h2
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '36px',
                fontWeight: 400,
                color: '#1E1E1E',
                marginBottom: '12px',
              }}
            >
              You're Registered!
            </h2>
            <p style={{ fontSize: '15px', color: '#53616B', marginBottom: '32px', lineHeight: 1.7 }}>
              Thank you for registering for {seminar.title}. A confirmation has been recorded
              with all course details.
            </p>
            <div
              style={{ borderTop: '1px solid #C8BDA5', paddingTop: '24px', textAlign: 'left' }}
            >
              {[
                ['Seminar', seminar.title],
                ['Dates', dateDisplay],
                ['Location', seminar.location],
                ['Ticket', selectedTicket?.name ?? ''],
                ['Quantity', String(quantity)],
                ['Amount', formatCurrency(totalAmount)],
                ['Confirmation #', confirmationNumber],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    fontSize: '13px',
                    borderBottom: '1px solid #C8BDA5',
                  }}
                >
                  <span style={{ color: '#53616B' }}>{label}</span>
                  <span style={{ color: '#3D4852', fontWeight: 500 }}>{value}</span>
                </div>
              ))}
            </div>
            <Link
              href="/seminars"
              className="btn-teal"
              style={{ marginTop: '28px', display: 'block', width: '100%' }}
            >
              Browse More Courses
            </Link>
          </div>
        </div>

        <style>{`
          @media (max-width: 768px) {
            .confirm-box { padding: 36px 24px !important; margin: 40px 5vw !important; }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div style={{ background: '#D4C4A8', minHeight: '100vh' }}>
      {/* Header */}
      <div
        style={{
          background: '#FDFAF6',
          borderBottom: '1px solid #C8BDA5',
          padding: '120px 10vw 48px',
        }}
        className="reg-header"
      >
        <Link
          href={`/seminars/${seminar.slug}`}
          style={{
            fontSize: '11px',
            letterSpacing: '0.08em',
            color: '#5a755c',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '24px',
            textDecoration: 'none',
          }}
        >
          ← Back to Seminar Details
        </Link>
        <h1
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '38px',
            fontWeight: 400,
            color: '#1E1E1E',
            marginBottom: '8px',
          }}
        >
          Complete Your Registration
        </h1>
        <p style={{ fontSize: '14px', color: '#53616B' }}>
          {seminar.title} · {dateDisplay} · {seminar.location}
        </p>
      </div>

      {/* Progress bar */}
      <div
        style={{
          background: '#FDFAF6',
          borderBottom: '1px solid #C8BDA5',
          padding: '0 10vw',
          display: 'flex',
          overflowX: 'auto',
        }}
      >
        {steps.map((s) => (
          <div
            key={s.num}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '18px 24px',
              fontSize: '12px',
              color:
                step === s.num
                  ? '#1E5F5F'
                  : step > s.num
                  ? '#5a755c'
                  : '#53616B',
              borderBottom:
                step === s.num
                  ? '2px solid #1E5F5F'
                  : '2px solid transparent',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background:
                  step === s.num
                    ? '#1E5F5F'
                    : step > s.num
                    ? '#5a755c'
                    : '#C8BDA5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                color: step >= s.num ? '#FDFAF6' : '#3D4852',
              }}
            >
              {step > s.num ? '✓' : s.num}
            </div>
            {s.label}
          </div>
        ))}
      </div>

      {/* Body */}
      <div
        style={{
          padding: '60px 10vw',
          display: 'grid',
          gridTemplateColumns: '1fr 360px',
          gap: '48px',
          alignItems: 'start',
        }}
        className="reg-body-grid"
      >
        <div>
          {/* Step 1: Your Information */}
          {step === 1 && (
            <div
              style={{
                background: '#FDFAF6',
                border: '1px solid #C8BDA5',
                padding: '36px 32px',
                marginBottom: '24px',
              }}
            >
              <h3
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '22px',
                  fontWeight: 500,
                  color: '#1E1E1E',
                  marginBottom: '24px',
                }}
              >
                Your Information
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }} className="form-grid-2">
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
                  <label htmlFor="reg-phone">Phone Number <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input id="reg-phone" name="phone" type="tel" placeholder="(555) 000-0000" required value={info.phone} onChange={handleInfoChange} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-licenseType">License / Credential Type</label>
                  <select id="reg-licenseType" name="licenseType" value={info.licenseType} onChange={handleInfoChange}>
                    <option value="">Select…</option>
                    <option value="LMP">LMP — Licensed Massage Practitioner</option>
                    <option value="PT">PT — Physical Therapist</option>
                    <option value="LMHC">LMHC — Licensed Mental Health Counselor</option>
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
                  if (!info.firstName || !info.lastName || !info.email || !info.phone) return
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
            <div
              style={{
                background: '#FDFAF6',
                border: '1px solid #C8BDA5',
                padding: '36px 32px',
                marginBottom: '24px',
              }}
            >
              <h3
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '22px',
                  fontWeight: 500,
                  color: '#1E1E1E',
                  marginBottom: '24px',
                }}
              >
                Ticket Selection
              </h3>
              <p style={{ fontSize: '12px', color: '#53616B', marginBottom: '16px' }}>
                {seminar.title} · {dateDisplay} · {seminar.location}
              </p>
              {seminar.ticketOptions.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 0',
                    borderBottom: '1px solid #C8BDA5',
                    cursor: 'pointer',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 500,
                        color: '#3D4852',
                        marginBottom: '2px',
                      }}
                    >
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
                      <div style={{ fontSize: '12px', color: '#53616B', paddingLeft: '20px' }}>
                        {ticket.description}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {selectedTicketId === ticket.id && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button
                          onClick={(e) => { e.stopPropagation(); setQuantity(Math.max(1, quantity - 1)) }}
                          style={{
                            width: '28px',
                            height: '28px',
                            background: '#C4B698',
                            border: '1px solid #C8BDA5',
                            cursor: 'pointer',
                            fontSize: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          −
                        </button>
                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#1E1E1E', minWidth: '20px', textAlign: 'center' }}>
                          {quantity}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); setQuantity(quantity + 1) }}
                          style={{
                            width: '28px',
                            height: '28px',
                            background: '#C4B698',
                            border: '1px solid #C8BDA5',
                            cursor: 'pointer',
                            fontSize: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          +
                        </button>
                      </div>
                    )}
                    <div style={{ fontSize: '16px', fontWeight: 500, color: '#1E5F5F', minWidth: '60px', textAlign: 'right' }}>
                      {formatCurrency(ticket.price)}
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  className="btn-outline-teal"
                  onClick={() => setStep(1)}
                  style={{ padding: '12px 24px' }}
                >
                  ← Back
                </button>
                <button
                  className="btn-teal"
                  onClick={() => setStep(3)}
                  disabled={!selectedTicketId}
                >
                  Continue to Payment →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div
              style={{
                background: '#FDFAF6',
                border: '1px solid #C8BDA5',
                padding: '36px 32px',
                marginBottom: '24px',
              }}
            >
              <h3
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '22px',
                  fontWeight: 500,
                  color: '#1E1E1E',
                  marginBottom: '24px',
                }}
              >
                Payment Details
              </h3>
              <div
                style={{
                  background: '#D8EBD9',
                  border: '1px solid #A8C9AB',
                  padding: '12px 16px',
                  marginBottom: '24px',
                  fontSize: '12px',
                  color: '#3D4852',
                }}
              >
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
                    placeholder="•••• •••• •••• ••••"
                    value={payment.cardNumber}
                    onChange={handlePaymentChange}
                    maxLength={19}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }} className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="reg-expiry">Expiry <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input
                    id="reg-expiry"
                    name="expiry"
                    type="text"
                    placeholder="MM / YY"
                    value={payment.expiry}
                    onChange={handlePaymentChange}
                    maxLength={7}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-cvc">CVC <span style={{ color: '#1E5F5F' }}>*</span></label>
                  <input
                    id="reg-cvc"
                    name="cvc"
                    type="text"
                    placeholder="•••"
                    value={payment.cvc}
                    onChange={handlePaymentChange}
                    maxLength={4}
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

              <div
                style={{
                  background: '#D8EBD9',
                  border: '1px solid #A8C9AB',
                  padding: '16px 18px',
                  marginTop: '20px',
                }}
              >
                <p style={{ fontSize: '12px', color: '#53616B', lineHeight: 1.6, margin: 0 }}>
                  <strong style={{ color: '#3D4852' }}>Cancellation Policy:</strong> Full
                  refund 30+ days before. 50% refund 14–29 days before. No refund within 14
                  days — transfers available.
                </p>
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
        <div
          style={{
            background: '#FDFAF6',
            border: '1px solid #C8BDA5',
            padding: '32px 28px',
            position: 'sticky',
            top: '100px',
          }}
          className="order-summary"
        >
          <div
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '20px',
              fontWeight: 500,
              color: '#1E1E1E',
              marginBottom: '4px',
            }}
          >
            Order Summary
          </div>
          <div style={{ fontSize: '12px', color: '#53616B', marginBottom: '0' }}>
            {seminar.title} · {seminar.location}
          </div>
          <div style={{ height: '1px', background: '#C8BDA5', margin: '20px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px' }}>
            <span style={{ color: '#53616B', maxWidth: '180px', lineHeight: 1.4 }}>
              {selectedTicket?.name} × {quantity}
            </span>
            <span style={{ fontWeight: 500, color: '#3D4852' }}>
              {formatCurrency(selectedTicket?.price ?? 0)}
            </span>
          </div>
          <div style={{ fontSize: '12px', color: '#53616B', marginBottom: '12px' }}>
            {dateDisplay}
          </div>
          <div style={{ height: '1px', background: '#C8BDA5', margin: '16px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px' }}>
            <span style={{ color: '#53616B' }}>Subtotal</span>
            <span style={{ fontWeight: 500, color: '#3D4852' }}>{formatCurrency(totalAmount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '16px' }}>
            <span style={{ color: '#53616B' }}>Processing Fee</span>
            <span style={{ fontWeight: 500, color: '#3D4852' }}>$0</span>
          </div>
          <div
            style={{
              borderTop: '1px solid #C8BDA5',
              paddingTop: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '13px', color: '#3D4852', fontWeight: 500 }}>
              Total Due Today
            </span>
            <span
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '28px',
                fontWeight: 400,
                color: '#1E1E1E',
              }}
            >
              {formatCurrency(totalAmount)}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .reg-body-grid { grid-template-columns: 1fr !important; padding: 40px 6vw !important; }
          .order-summary { position: static !important; }
          .reg-header { padding: 90px 6vw 36px !important; }
        }
        @media (max-width: 768px) {
          .reg-body-grid { padding: 32px 5vw !important; gap: 24px !important; }
          .form-grid-2 { grid-template-columns: 1fr !important; gap: 12px !important; }
          .reg-header { padding: 80px 5vw 32px !important; }
        }
      `}</style>
    </div>
  )
}
