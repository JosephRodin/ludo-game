'use client'

import { useState } from 'react'

interface Props {
  testimonialId: string
  current: boolean
}

export default function TestimonialActiveToggle({ testimonialId, current }: Props) {
  const [active, setActive] = useState(current)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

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
        className={`dash-badge ${active ? 'dash-badge-success' : 'dash-badge-neutral'}`}
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          border: 'none',
          outline: 'none',
          fontFamily: 'var(--font-body), sans-serif',
          cursor: saving ? 'wait' : 'pointer',
          opacity: saving ? 0.7 : 1,
        }}
      >
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      {error && (
        <span style={{ position: 'absolute', top: '100%', left: 0, fontSize: '10px', color: '#c0392b', whiteSpace: 'nowrap', marginTop: '2px' }}>
          Save failed
        </span>
      )}
    </div>
  )
}
