'use client'

import { useState } from 'react'
import Link from 'next/link'
import { formatMoney } from '@/lib/utils'

interface Ticket {
  id: string
  name: string
  description: string | null
  price: number
  seatsAvailable: number | null
}

export default function SeminarTicketPicker({
  slug,
  ticketOptions,
  fallbackPrice,
  externalUrl,
  organizer,
}: {
  slug: string
  ticketOptions: Ticket[]
  fallbackPrice: number
  externalUrl?: string | null
  organizer?: string | null
}) {
  const [selectedId, setSelectedId] = useState(ticketOptions[0]?.id)
  const selected = ticketOptions.find((t) => t.id === selectedId)

  return (
    <div className="register-card reveal">
      <p className="register-eyebrow">Register · From</p>
      <p className="register-price">{formatMoney(selected?.price ?? fallbackPrice)}</p>

      {ticketOptions.length > 0 ? (
        <div role="radiogroup" aria-label="Ticket options">
          {ticketOptions.map((ticket) => (
            <label key={ticket.id} className={`ticket-card${selectedId === ticket.id ? ' selected' : ''}`}>
              <input
                type="radio"
                name="ticket"
                value={ticket.id}
                checked={selectedId === ticket.id}
                onChange={() => setSelectedId(ticket.id)}
                className="ticket-radio-input"
              />
              <strong>{ticket.name}</strong>
              {ticket.description && <span>{ticket.description}</span>}
              <b>{formatMoney(ticket.price)}</b>
              {ticket.seatsAvailable != null && ticket.seatsAvailable <= 5 && (
                <span style={{ color: '#B08050' }}>⚠ {ticket.seatsAvailable} seats remaining</span>
              )}
            </label>
          ))}
        </div>
      ) : (
        <p style={{ fontSize: '13px', marginTop: '12px' }}>Contact us for pricing information.</p>
      )}

      {externalUrl ? (
        <>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{ width: '100%', marginTop: '18px' }}
          >
            Register with Organizer →
          </a>
          <p style={{ fontSize: '12px', textAlign: 'center', marginTop: '12px' }}>
            Registration and payment are handled by {organizer || 'the organizer'} on their site.
          </p>
        </>
      ) : (
        <>
          <Link href={`/workshops/${slug}/register`} className="btn" style={{ width: '100%', marginTop: '18px' }}>
            Register Now →
          </Link>
          <p style={{ fontSize: '12px', textAlign: 'center', marginTop: '12px' }}>
            Secure checkout · Refunds available per cancellation policy
          </p>
        </>
      )}
    </div>
  )
}
