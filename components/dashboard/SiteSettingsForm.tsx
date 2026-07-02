'use client'

import { useState } from 'react'
import { parseVideoEmbed } from '@/lib/video'

const TYPE_LABELS: Record<string, string> = {
  youtube: 'YouTube video detected',
  vimeo: 'Vimeo video detected',
  mp4: 'Direct video file detected',
  unknown: 'Could not detect a video type from this URL',
}

export default function SiteSettingsForm({ initialHeroVideoUrl }: { initialHeroVideoUrl: string }) {
  const [heroVideoUrl, setHeroVideoUrl] = useState(initialHeroVideoUrl)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  const detected = heroVideoUrl ? parseVideoEmbed(heroVideoUrl) : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setStatus('submitting')
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroVideoUrl }),
      })
      if (!res.ok) throw new Error()
      setStatus('success')
    } catch {
      setError('Failed to save. Please try again.')
      setStatus('error')
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '560px' }}>
      <div className="form-field" style={{ marginBottom: '8px' }}>
        <label htmlFor="heroVideoUrl">Homepage Hero Video URL</label>
        <input
          id="heroVideoUrl"
          type="text"
          placeholder="https://... (YouTube, Vimeo, or a direct .mp4 link)"
          value={heroVideoUrl}
          onChange={(e) => setHeroVideoUrl(e.target.value)}
        />
      </div>
      <p style={{ fontSize: '12px', color: '#53616B', marginBottom: '4px' }}>
        Used as the autoplaying background video on the homepage and Seminars page heroes. A direct
        MP4 link gives the smoothest looping background — YouTube/Vimeo links work but are less reliable
        for a seamless loop.
      </p>
      {detected && (
        <p style={{ fontSize: '12px', color: detected.type === 'unknown' ? '#c0392b' : '#2e7d32', marginBottom: '20px' }}>
          {TYPE_LABELS[detected.type]}
        </p>
      )}

      {error && (
        <p style={{ color: '#c0392b', fontSize: '13px', marginBottom: '16px', padding: '10px 14px', background: '#fdf0f0', border: '1px solid #f5c6c6' }}>
          {error}
        </p>
      )}
      {status === 'success' && (
        <p style={{ color: '#2e7d32', fontSize: '13px', marginBottom: '16px', padding: '10px 14px', background: '#D8EBD9', border: '1px solid #A8C9AB' }}>
          Saved.
        </p>
      )}

      <button type="submit" disabled={status === 'submitting'} className="btn-teal" style={{ marginTop: '12px' }}>
        {status === 'submitting' ? 'Saving…' : 'Save Video URL'}
      </button>
    </form>
  )
}
