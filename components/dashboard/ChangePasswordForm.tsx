'use client'

import { useState } from 'react'

export default function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match.')
      return
    }

    setStatus('submitting')
    try {
      const res = await fetch('/api/settings/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to change password')
        setStatus('error')
        return
      }
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setStatus('success')
    } catch {
      setError('Server error. Please try again.')
      setStatus('error')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="dash-form" style={{ maxWidth: '420px' }}>
      <div className="form-field" style={{ marginBottom: '16px' }}>
        <label htmlFor="currentPassword">Current Password</label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          value={form.currentPassword}
          onChange={handleChange}
          autoComplete="current-password"
        />
      </div>
      <div className="form-field" style={{ marginBottom: '16px' }}>
        <label htmlFor="newPassword">New Password</label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={8}
          value={form.newPassword}
          onChange={handleChange}
          autoComplete="new-password"
        />
      </div>
      <div className="form-field" style={{ marginBottom: '20px' }}>
        <label htmlFor="confirmPassword">Confirm New Password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
        />
      </div>

      {error && (
        <p
          style={{
            color: '#a83a26',
            fontSize: '13px',
            marginBottom: '16px',
            padding: '10px 14px',
            background: '#F6D9D3',
            border: '1px solid rgba(168, 58, 38, 0.25)',
            borderRadius: '14px',
          }}
        >
          {error}
        </p>
      )}
      {status === 'success' && (
        <p
          style={{
            color: '#1E5F5F',
            fontSize: '13px',
            marginBottom: '16px',
            padding: '10px 14px',
            background: '#D8EBD9',
            border: '1px solid rgba(30, 95, 95, 0.2)',
            borderRadius: '14px',
          }}
        >
          Password updated successfully.
        </p>
      )}

      <button type="submit" disabled={status === 'submitting'} className="dash-btn dash-btn-primary">
        {status === 'submitting' ? 'Saving…' : 'Change Password'}
      </button>
    </form>
  )
}
