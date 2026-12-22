'use client'

import { useState } from 'react'
import ImageUpload from '@/components/dashboard/ImageUpload'

export const DEFAULT_HERO_IMAGE = '/images/site/hero-home-portrait.jpg'

export default function HeroImageForm({ initialHeroImageUrl }: { initialHeroImageUrl: string }) {
  const [heroImageUrl, setHeroImageUrl] = useState(initialHeroImageUrl)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  const save = async (url: string) => {
    setError('')
    setStatus('submitting')
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroImageUrl: url }),
      })
      if (!res.ok) throw new Error()
      setHeroImageUrl(url)
      setStatus('success')
    } catch {
      setError('Failed to save. Please try again.')
      setStatus('error')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    save(heroImageUrl)
  }

  const preview = heroImageUrl || DEFAULT_HERO_IMAGE

  return (
    <form onSubmit={handleSubmit} className="dash-form" style={{ maxWidth: '560px' }}>
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            overflow: 'hidden',
            flexShrink: 0,
            border: '3px solid #D4C4A8',
            background: '#F5EDE0',
          }}
        >
          <img src={preview} alt="Homepage hero photo preview" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
        </div>
        <p style={{ fontSize: '12px', color: '#53616B', flex: '1 1 220px', margin: 0 }}>
          This photo appears inside the animated circle in the homepage hero. A square or portrait photo with the
          face near the upper-middle works best. Preview shows how it will be cropped.
        </p>
      </div>

      <ImageUpload
        value={heroImageUrl}
        onChange={(url) => {
          setHeroImageUrl(url)
          setStatus('idle')
        }}
        folder="site"
        label="Hero Photo"
      />

      {error && (
        <p
          style={{
            color: '#a83a26',
            fontSize: '13px',
            margin: '16px 0',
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
            margin: '16px 0',
            padding: '10px 14px',
            background: '#D8EBD9',
            border: '1px solid rgba(30, 95, 95, 0.2)',
            borderRadius: '14px',
          }}
        >
          Saved. The homepage now shows this photo.
        </p>
      )}

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
        <button type="submit" disabled={status === 'submitting'} className="dash-btn dash-btn-primary">
          {status === 'submitting' ? 'Saving…' : 'Save Hero Photo'}
        </button>
        {heroImageUrl && (
          <button type="button" disabled={status === 'submitting'} className="dash-btn" onClick={() => save('')}>
            Use Default Photo
          </button>
        )}
      </div>
    </form>
  )
}
