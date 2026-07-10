'use client'

import { useState } from 'react'

interface Props {
  registrationId: string
  current: string
  colors: { bg: string; color: string }
}

const STATUS_OPTIONS = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'paid', label: 'Paid' },
  { value: 'refunded', label: 'Refunded' },
]

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  paid: { bg: '#D8EBD9', color: '#2e7d32' },
  unpaid: { bg: '#fff3cd', color: '#856404' },
  refunded: { bg: '#e9ecef', color: '#495057' },
}

export default function PaymentStatusSelect({ registrationId, current }: Props) {
  const [status, setStatus] = useState(current)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  const colors = STATUS_COLORS[status] ?? STATUS_COLORS.unpaid

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value
    const prev = status
    setStatus(newStatus)
    setSaving(true)
    setError(false)

    try {
      const res = await fetch(`/api/registrations/${registrationId}/payment-status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error()
    } catch {
      setStatus(prev)
      setError(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <select
        value={status}
        onChange={handleChange}
        disabled={saving}
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          background: colors.bg,
          color: colors.color,
          border: 'none',
          padding: '4px 28px 4px 10px',
          fontSize: '11px',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          fontWeight: 600,
          borderRadius: '2px',
          cursor: saving ? 'wait' : 'pointer',
          fontFamily: 'Montserrat, sans-serif',
          minWidth: '90px',
          opacity: saving ? 0.7 : 1,
        }}
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {/* Dropdown arrow */}
      <span
        style={{
          position: 'absolute',
          right: '8px',
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
          color: colors.color,
          fontSize: '8px',
        }}
      >
        ▾
      </span>
      {error && (
        <span
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            fontSize: '10px',
            color: '#c0392b',
            whiteSpace: 'nowrap',
            marginTop: '2px',
          }}
        >
          Save failed
        </span>
      )}
    </div>
  )
}
