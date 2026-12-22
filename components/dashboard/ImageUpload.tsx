'use client'

import { useRef, useState } from 'react'

interface ImageUploadProps {
  value: string
  onChange: (url: string) => void
  folder: string
  label?: string
}

export default function ImageUpload({ value, onChange, folder, label = 'Image' }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Upload failed')
      onChange(data.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="form-field">
      <label>{label}</label>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        {value ? (
          <div
            style={{
              width: '96px',
              height: '96px',
              border: '1px solid rgba(30, 95, 95, 0.14)',
              borderRadius: '16px',
              overflow: 'hidden',
              flexShrink: 0,
              background: '#F5EDE0',
            }}
          >
            <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ) : (
          <div
            style={{
              width: '96px',
              height: '96px',
              border: '1px dashed rgba(30, 95, 95, 0.28)',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: '#8a9299',
              fontSize: '11px',
              textAlign: 'center',
              padding: '8px',
              background: 'rgba(122, 158, 126, 0.06)',
            }}
          >
            No image
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            disabled={uploading}
            style={{ fontSize: '13px' }}
          />
          {value && !uploading && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="dash-btn dash-btn-danger dash-btn-sm"
              style={{ width: 'fit-content' }}
            >
              Remove image
            </button>
          )}
          {uploading && <span style={{ fontSize: '12px', color: '#53616B' }}>Uploading…</span>}
          {error && <span style={{ fontSize: '12px', color: '#c0392b' }}>{error}</span>}
        </div>
      </div>
    </div>
  )
}
