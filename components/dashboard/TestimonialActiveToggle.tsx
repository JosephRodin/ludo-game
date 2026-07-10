'use client'

import { useState } from 'react'

interface Props {
  testimonialId: string
  current: boolean
}

const COLORS = {
  active: { bg: '#D8EBD9', color: '#2e7d32' },
  inactive: { bg: '#e9ecef', color: '#495057' },
}

export default function TestimonialActiveToggle({ testimonialId, current }: Props) {
  const [active, setActive] = useState(current)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  const colors = active ? COLORS.active : COLORS.inactive

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newActive = e.target.value === 'active'
    const prev = active
    setActive(newActive)
    setSaving(true)
    setError(false)

    try {
      const res = await fetch(`/api/testimonials/${testimonialId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: newActive }),
      })
      if (!res.ok) throw new Error()
    } catch {
      setActive(prev)
      setError(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <select
        value={active ? 'active' : 'inactive'}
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
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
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
        <span style={{ position: 'absolute', top: '100%', left: 0, fontSize: '10px', color: '#c0392b', whiteSpace: 'nowrap', marginTop: '2px' }}>
          Save failed
        </span>
      )}
    </div>
  )
}
