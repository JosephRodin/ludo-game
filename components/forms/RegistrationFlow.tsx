'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { parseDates, formatCurrency, formatMoney, formatDate } from '@/lib/utils'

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

const errorInputStyle: React.CSSProperties = { borderColor: '#c0392b' }

const MAX_QUANTITY = 4

interface GuestInfo {
  firstName: string
  lastName: string
  email: string
  phone: string
  licenseType: string
  stateLicense: string
}

const emptyGuest: GuestInfo = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  licenseType: '',
  stateLicense: '',
}

const REQUIRED_GUEST_FIELDS: { key: keyof GuestInfo; label: string }[] = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'email', label: 'Email Address' },
  { key: 'phone', label: 'Phone Number' },
]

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
  const [guests, setGuests] = useState<GuestInfo[]>([])
  const [guestErrors, setGuestErrors] = useState<Record<number, Record<string, boolean>>>({})
  const [payment, setPayment] = useState({
    nameOnCard: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
  })
  const [confirmationNumber, setConfirmationNumber] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [step1Errors, setStep1Errors] = useState<Record<string, boolean>>({})

  const REQUIRED_STEP1_FIELDS: { key: keyof typeof info; label: string }[] = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'email', label: 'Email Address' },
    { key: 'phone', label: 'Cell Phone Number' },
    { key: 'address', label: 'Address' },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'zip', label: 'Zip Code' },
  ]

  const selectedTicket =
    seminar.ticketOptions.find((t) => t.id === selectedTicketId) ??
    seminar.ticketOptions[0]

  // One ticket per attendee: the purchaser plus every guest they've added.
  const quantity = guests.length + 1

  const subtotalAmount = selectedTicket ? selectedTicket.price * quantity : 0

  // Coupon. These amounts are for display only: the server recomputes the
  // price (and re-validates the code) when the registration is submitted.
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; total: number } | null>(null)
  const [couponMessage, setCouponMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [applyingCoupon, setApplyingCoupon] = useState(false)
  const [confirmed, setConfirmed] = useState<{ total: number; discount: number; couponCode: string | null } | null>(null)

  const discountAmount = appliedCoupon?.discount ?? 0
  const totalAmount = appliedCoupon?.total ?? subtotalAmount

  const checkCoupon = async (code: string) => {
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, seminarId: seminar.id, ticketOptionId: selectedTicketId, quantity }),
    })
    return res.json()
  }

  const handleApplyCoupon = async () => {
    const code = couponInput.trim()
    if (!code) {
      setCouponMessage({ kind: 'error', text: 'Enter a coupon code.' })
      return
    }
    setApplyingCoupon(true)
    setCouponMessage(null)
    try {
      const data = await checkCoupon(code)
      if (data.valid) {
        setAppliedCoupon({ code: data.code, discount: data.discount, total: data.total })
        setCouponMessage({ kind: 'ok', text: `Coupon ${data.code} applied: you save ${formatMoney(data.discount)}.` })
      } else {
        setAppliedCoupon(null)
        setCouponMessage({ kind: 'error', text: data.error ?? 'Could not apply that coupon.' })
      }
    } catch {
      setCouponMessage({ kind: 'error', text: 'Could not check the coupon. Please try again.' })
    } finally {
      setApplyingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponMessage(null)
    setCouponInput('')
  }

  // If the ticket option or attendee count changes after a coupon was applied,
  // check the coupon again against the new selection.
  const appliedCode = appliedCoupon?.code
  useEffect(() => {
    if (!appliedCode) return
    let cancelled = false
    checkCoupon(appliedCode)
      .then((data) => {
        if (cancelled) return
        if (data.valid) {
          setAppliedCoupon({ code: data.code, discount: data.discount, total: data.total })
          setCouponMessage({ kind: 'ok', text: `Coupon ${data.code} applied: you save ${formatMoney(data.discount)}.` })
        } else {
          setAppliedCoupon(null)
          setCouponMessage({ kind: 'error', text: data.error ?? 'That coupon no longer applies.' })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTicketId, quantity])

  const canAddGuest = guests.length < MAX_QUANTITY - 1

  const addGuest = () => {
    if (!canAddGuest) return
    setGuests((prev) => [...prev, { ...emptyGuest }])
  }

  const removeGuest = (index: number) => {
    setGuests((prev) => prev.filter((_, i) => i !== index))
    setGuestErrors((prev) => {
      const next: Record<number, Record<string, boolean>> = {}
      Object.keys(prev).forEach((k) => {
        const idx = Number(k)
        if (idx < index) next[idx] = prev[idx]
        else if (idx > index) next[idx - 1] = prev[idx]
      })
      return next
    })
  }

  const handleGuestChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    const nextValue = name === 'phone' ? value.replace(/\D/g, '').slice(0, 15) : value
    setGuests((prev) => prev.map((g, i) => (i === index ? { ...g, [name]: nextValue } : g)))
    if (guestErrors[index]?.[name] && nextValue) {
      setGuestErrors((prev) => {
        const next = { ...prev, [index]: { ...prev[index] } }
        delete next[index][name]
        if (Object.keys(next[index]).length === 0) delete next[index]
        return next
      })
    }
  }

  const validateGuests = (): boolean => {
    const errors: Record<number, Record<string, boolean>> = {}
    guests.forEach((guest, index) => {
      REQUIRED_GUEST_FIELDS.forEach((f) => {
        if (!guest[f.key]) {
          errors[index] = { ...(errors[index] ?? {}), [f.key]: true }
        }
      })
    })
    setGuestErrors(errors)
    return Object.keys(errors).length === 0
  }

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
    if (step1Errors[name] && nextValue) {
      setStep1Errors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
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
          couponCode: appliedCoupon?.code ?? null,
          ...info,
          guests,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        if (data.code && data.code !== 'payment_failed') {
          // The coupon stopped being valid between Apply and submit.
          setAppliedCoupon(null)
          setCouponMessage({ kind: 'error', text: data.error })
        }
        throw new Error(data.error ?? 'Registration failed')
      }
      const data = await res.json()
      setConfirmationNumber(data.confirmationNumber)
      setConfirmed({ total: data.total, discount: data.discount, couponCode: data.couponCode })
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
              ...(confirmed?.couponCode
                ? [
                    ['Coupon', confirmed.couponCode],
                    ['Discount', `−${formatMoney(confirmed.discount)}`],
                  ]
                : []),
              ['Amount', formatMoney(confirmed?.total ?? totalAmount)],
              ['Confirmation #', confirmationNumber],
            ].map(([label, value]) => (
              <div key={label} className="reg-confirm-row">
                <span style={{ color: '#53616B' }}>{label}</span>
                <span style={{ color: '#3D4852', fontWeight: 700 }}>{value}</span>
              </div>
            ))}
          </div>
          <Link href="/workshops" className="btn" style={{ marginTop: '26px', width: '100%' }}>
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
          <Link href={`/workshops/${seminar.slug}`} className="back-link">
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
              <p style={{ fontSize: '12px', marginBottom: '16px', color: '#53616B' }}>Guest 1 (primary registrant)</p>
              <div className="form-grid-2" style={{ marginBottom: '16px' }}>
                <div className="form-field">
                  <label htmlFor="reg-firstName">First Name <span style={{ color: '#c0392b' }}>*</span></label>
                  <input id="reg-firstName" name="firstName" type="text" placeholder="e.g. Sarah" required value={info.firstName} onChange={handleInfoChange} style={step1Errors.firstName ? errorInputStyle : undefined} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-lastName">Last Name <span style={{ color: '#c0392b' }}>*</span></label>
                  <input id="reg-lastName" name="lastName" type="text" placeholder="e.g. Mitchell" required value={info.lastName} onChange={handleInfoChange} style={step1Errors.lastName ? errorInputStyle : undefined} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-email">Email Address <span style={{ color: '#c0392b' }}>*</span></label>
                  <input id="reg-email" name="email" type="email" placeholder="sarah@example.com" required value={info.email} onChange={handleInfoChange} style={step1Errors.email ? errorInputStyle : undefined} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-phone">Cell Phone Number <span style={{ color: '#c0392b' }}>*</span></label>
                  <input id="reg-phone" name="phone" type="tel" inputMode="numeric" pattern="[0-9]*" placeholder="5550000000" required value={info.phone} onChange={handleInfoChange} style={step1Errors.phone ? errorInputStyle : undefined} />
                  {step1Errors.phone && (
                    <p style={{ color: '#c0392b', fontSize: '12px', marginTop: '4px' }}>Phone number is mandatory.</p>
                  )}
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: '16px' }}>
                <label htmlFor="reg-address">Address <span style={{ color: '#c0392b' }}>*</span></label>
                <input id="reg-address" name="address" type="text" placeholder="123 Main St" required value={info.address} onChange={handleInfoChange} style={step1Errors.address ? errorInputStyle : undefined} />
              </div>
              <div className="form-grid-2" style={{ marginBottom: '16px' }}>
                <div className="form-field">
                  <label htmlFor="reg-city">City <span style={{ color: '#c0392b' }}>*</span></label>
                  <input id="reg-city" name="city" type="text" placeholder="e.g. Seattle" required value={info.city} onChange={handleInfoChange} style={step1Errors.city ? errorInputStyle : undefined} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-state">State <span style={{ color: '#c0392b' }}>*</span></label>
                  <input id="reg-state" name="state" type="text" placeholder="e.g. WA" required value={info.state} onChange={handleInfoChange} style={step1Errors.state ? errorInputStyle : undefined} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-zip">Zip Code <span style={{ color: '#c0392b' }}>*</span></label>
                  <input id="reg-zip" name="zip" type="text" inputMode="numeric" pattern="[0-9]*" placeholder="e.g. 98101" required value={info.zip} onChange={handleInfoChange} style={step1Errors.zip ? errorInputStyle : undefined} />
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
              {/* Additional guests — added directly below the primary registrant's details, in the
                  same form/step. Each guest gets their own contact info so they can each receive
                  their own confirmation, reminders, and CE updates, and be identified individually
                  in the CRM. */}
              <div style={{ marginTop: '28px' }}>
                <div style={{ height: '1px', background: 'rgba(30,95,95,.14)', margin: '0 0 20px' }} />
                <h3 style={{ marginBottom: '4px' }}>Additional Guests</h3>
                <p style={{ fontSize: '12px', marginBottom: '16px' }}>
                  Registering with colleagues? Add each guest&apos;s own contact info below.
                </p>

                {guests.map((guest, index) => (
                  <div
                    key={index}
                    className="reg-panel"
                    style={{
                      marginBottom: '16px',
                      paddingBottom: '16px',
                      borderBottom: '1px solid rgba(30,95,95,.14)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#3D4852' }}>
                        Guest {index + 2}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeGuest(index)}
                        className="btn-outline-teal"
                        style={{ padding: '4px 12px', fontSize: '12px' }}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="form-grid-2">
                      <div className="form-field">
                        <label htmlFor={`guest-${index}-firstName`}>First Name <span style={{ color: '#c0392b' }}>*</span></label>
                        <input
                          id={`guest-${index}-firstName`}
                          name="firstName"
                          type="text"
                          placeholder="e.g. Alex"
                          value={guest.firstName}
                          onChange={(e) => handleGuestChange(index, e)}
                          style={guestErrors[index]?.firstName ? errorInputStyle : undefined}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`guest-${index}-lastName`}>Last Name <span style={{ color: '#c0392b' }}>*</span></label>
                        <input
                          id={`guest-${index}-lastName`}
                          name="lastName"
                          type="text"
                          placeholder="e.g. Rivera"
                          value={guest.lastName}
                          onChange={(e) => handleGuestChange(index, e)}
                          style={guestErrors[index]?.lastName ? errorInputStyle : undefined}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`guest-${index}-email`}>Email Address <span style={{ color: '#c0392b' }}>*</span></label>
                        <input
                          id={`guest-${index}-email`}
                          name="email"
                          type="email"
                          placeholder="alex@example.com"
                          value={guest.email}
                          onChange={(e) => handleGuestChange(index, e)}
                          style={guestErrors[index]?.email ? errorInputStyle : undefined}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`guest-${index}-phone`}>Phone Number <span style={{ color: '#c0392b' }}>*</span></label>
                        <input
                          id={`guest-${index}-phone`}
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="5550000000"
                          value={guest.phone}
                          onChange={(e) => handleGuestChange(index, e)}
                          style={guestErrors[index]?.phone ? errorInputStyle : undefined}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`guest-${index}-licenseType`}>License / Credential Type</label>
                        <select
                          id={`guest-${index}-licenseType`}
                          name="licenseType"
                          value={guest.licenseType}
                          onChange={(e) => handleGuestChange(index, e)}
                        >
                          <option value="">Select…</option>
                          <option value="LMP">LMP: Licensed Massage Practitioner</option>
                          <option value="PT">PT: Physical Therapist</option>
                          <option value="LMHC">LMHC: Licensed Mental Health Counselor</option>
                          <option value="Other Licensed">Other Licensed Healthcare Provider</option>
                          <option value="Student">Student / Not Yet Licensed</option>
                        </select>
                      </div>
                      <div className="form-field">
                        <label htmlFor={`guest-${index}-stateLicense`}>State of License</label>
                        <select
                          id={`guest-${index}-stateLicense`}
                          name="stateLicense"
                          value={guest.stateLicense}
                          onChange={(e) => handleGuestChange(index, e)}
                        >
                          <option value="">Select…</option>
                          <option value="WA">Washington (WA)</option>
                          <option value="OR">Oregon (OR)</option>
                          <option value="CA">California (CA)</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addGuest}
                  disabled={!canAddGuest}
                  className="btn-outline-teal"
                  style={{ padding: '10px 20px', fontSize: '13px' }}
                >
                  + Add Another Guest
                </button>
                <p style={{ fontSize: '12px', color: '#53616B', marginTop: '8px' }}>
                  {canAddGuest
                    ? `Up to ${MAX_QUANTITY} attendees per registration.`
                    : `You've reached the maximum of ${MAX_QUANTITY} attendees per registration.`}
                </p>
              </div>

              {(Object.keys(step1Errors).length > 0 || Object.keys(guestErrors).length > 0) && (
                <p style={{ color: '#c0392b', fontSize: '13px', margin: '16px 0 12px' }}>
                  {Object.keys(step1Errors).length > 0 && (
                    <>
                      Please fill in the following required field
                      {Object.keys(step1Errors).length > 1 ? 's' : ''}:{' '}
                      {REQUIRED_STEP1_FIELDS.filter((f) => step1Errors[f.key])
                        .map((f) => f.label)
                        .join(', ')}
                      .{' '}
                    </>
                  )}
                  {Object.keys(guestErrors).length > 0 && 'Please fill in all required guest fields before continuing.'}
                </p>
              )}
              <button
                className="btn-teal"
                onClick={() => {
                  const missing = REQUIRED_STEP1_FIELDS.filter((f) => !info[f.key])
                  const guestsValid = validateGuests()
                  if (missing.length > 0) {
                    setStep1Errors(Object.fromEntries(missing.map((f) => [f.key, true])))
                  } else {
                    setStep1Errors({})
                  }
                  if (missing.length > 0 || !guestsValid) return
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
                {seminar.title} · {dateDisplay} · {seminar.location} · {quantity} attendee{quantity > 1 ? 's' : ''}
              </p>
              {seminar.ticketOptions.map((ticket) => {
                const notEnoughSeats = ticket.seatsAvailable != null && ticket.seatsAvailable < quantity
                return (
                  <div
                    key={ticket.id}
                    onClick={() => !notEnoughSeats && setSelectedTicketId(ticket.id)}
                    className="reg-ticket-row"
                    style={notEnoughSeats ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                  >
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#3D4852', marginBottom: '2px' }}>
                        <input
                          type="radio"
                          name="ticket-select"
                          checked={selectedTicketId === ticket.id}
                          onChange={() => setSelectedTicketId(ticket.id)}
                          disabled={notEnoughSeats}
                          style={{ marginRight: '8px' }}
                        />
                        {ticket.name}
                      </div>
                      {ticket.description && (
                        <div style={{ fontSize: '12px', paddingLeft: '20px' }}>{ticket.description}</div>
                      )}
                      {notEnoughSeats && (
                        <div style={{ fontSize: '12px', paddingLeft: '20px', color: '#c0392b' }}>
                          Only {ticket.seatsAvailable} seat{ticket.seatsAvailable === 1 ? '' : 's'} available — not enough for your group of {quantity}.
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#1E5F5F', minWidth: '60px', textAlign: 'right' }}>
                        {formatCurrency(ticket.price)}
                      </div>
                    </div>
                  </div>
                )
              })}
              <p style={{ fontSize: '12px', color: '#53616B', marginTop: '8px' }}>
                {quantity} ticket{quantity > 1 ? 's' : ''} will be reserved — one for you and one for each guest
                added on the previous step.
              </p>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button className="btn-outline-teal" onClick={() => setStep(1)} style={{ padding: '12px 24px' }}>
                  ← Back
                </button>
                <button
                  className="btn-teal"
                  onClick={() => setStep(3)}
                  disabled={!selectedTicketId || (selectedTicket?.seatsAvailable ?? Infinity) < quantity}
                >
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
                  <label htmlFor="reg-nameOnCard">Name on Card <span style={{ color: '#c0392b' }}>*</span></label>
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
                  <label htmlFor="reg-cardNumber">Card Number <span style={{ color: '#c0392b' }}>*</span></label>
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
                  <label htmlFor="reg-expiry">Expiry <span style={{ color: '#c0392b' }}>*</span></label>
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
                  <label htmlFor="reg-cvc">CVC <span style={{ color: '#c0392b' }}>*</span></label>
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

              <div className="form-field" style={{ marginBottom: '24px' }}>
                <label htmlFor="reg-coupon">Coupon code (optional)</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    id="reg-coupon"
                    name="coupon"
                    type="text"
                    autoComplete="off"
                    placeholder="Enter code"
                    value={appliedCoupon ? appliedCoupon.code : couponInput}
                    disabled={!!appliedCoupon}
                    onChange={(e) => setCouponInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        if (!appliedCoupon) handleApplyCoupon()
                      }
                    }}
                    style={{ textTransform: 'uppercase' }}
                  />
                  {appliedCoupon ? (
                    <button type="button" className="btn-outline-teal" onClick={handleRemoveCoupon} style={{ padding: '10px 20px', fontSize: '12px' }}>
                      Remove
                    </button>
                  ) : (
                    <button type="button" className="btn-outline-teal" onClick={handleApplyCoupon} disabled={applyingCoupon} style={{ padding: '10px 20px', fontSize: '12px' }}>
                      {applyingCoupon ? 'Checking…' : 'Apply'}
                    </button>
                  )}
                </div>
                {couponMessage && (
                  <p
                    role="status"
                    style={{ fontSize: '12px', marginTop: '8px', color: couponMessage.kind === 'ok' ? '#1E5F5F' : '#c0392b' }}
                  >
                    {couponMessage.text}
                  </p>
                )}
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
                  : `Complete Registration & Pay ${formatMoney(totalAmount)} →`}
              </button>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '12px',
                  fontSize: '12px',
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
                style={{ marginTop: '16px', padding: '10px 20px', fontSize: '12px' }}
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
            <span style={{ fontWeight: 700, color: '#3D4852' }}>{formatMoney(subtotalAmount)}</span>
          </div>
          {appliedCoupon && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px', color: '#1E5F5F' }}>
              <span>Coupon {appliedCoupon.code}</span>
              <span style={{ fontWeight: 700 }}>{'−'}{formatMoney(discountAmount)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '16px' }}>
            <span>Processing Fee</span>
            <span style={{ fontWeight: 700, color: '#3D4852' }}>$0</span>
          </div>
          <div className="reg-summary-total">
            <span style={{ fontSize: '13px', color: '#3D4852', fontWeight: 700 }}>Total Due Today</span>
            <strong>{formatMoney(totalAmount)}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}
