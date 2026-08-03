'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  registrationId: string
  current: string
  colors?: { bg: string; color: string }
}

const STATUS_OPTIONS = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'paid', label: 'Paid' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'failed', label: 'Failed' },
]

const STATUS_BADGE_CLASS: Record<string, string> = {
  paid: 'dash-badge-success',
  unpaid: 'dash-badge-warning',
  refunded: 'dash-badge-neutral',
  failed: 'dash-badge-danger',
}

export default function PaymentStatusSelect({ registrationId, current }: Props) {
  const router = useRouter()
  const [status, setStatus] = useState(current)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  const badgeClass = STATUS_BADGE_CLASS[status] ?? STATUS_BADGE_CLASS.unpaid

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
        body: JSON.stringify({ paymentStatus: newStatus }),
      })
      if (!res.ok) throw new Error()
      // Changing status also updates paymentDate/Amount/Method server-side —
      // refresh so those columns (rendered from server data) stay in sync.
      router.refresh()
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
        className={`dash-badge ${badgeClass}`}
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          border: 'none',
          paddingRight: '26px',
          cursor: saving ? 'wait' : 'pointer',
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
          right: '10px',
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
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
