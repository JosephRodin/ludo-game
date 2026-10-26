'use client'

import { useState } from 'react'
import ImageUpload from '@/components/dashboard/ImageUpload'
import { parseVideoEmbed } from '@/lib/video'
import { videoPoster } from '@/lib/videoTestimonials'

type Layout = 'grid' | 'carousel'

interface Video {
  id: string
  title: string
  videoUrl: string
  posterUrl: string
  thumb: string | null
  active: boolean
  showOnHome: boolean
  showOnWorkshops: boolean
}

interface Props {
  initialVideos: Video[]
  initialHomeLayout: Layout
  initialWorkshopsLayout: Layout
}

const TYPE_LABELS: Record<string, string> = {
  youtube: 'YouTube video detected',
  vimeo: 'Vimeo video detected',
  mp4: 'Direct video file detected',
  unknown: 'Use a YouTube or Vimeo link, or a direct video file link (.mp4)',
}

const noticeStyle = (ok: boolean): React.CSSProperties => ({
  fontSize: '13px',
  margin: '0 0 16px',
  padding: '10px 14px',
  borderRadius: '14px',
  color: ok ? '#1E5F5F' : '#a83a26',
  background: ok ? '#D8EBD9' : '#F6D9D3',
  border: `1px solid ${ok ? 'rgba(30, 95, 95, 0.2)' : 'rgba(168, 58, 38, 0.25)'}`,
})

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.')
  return data
}

export default function VideoTestimonialManager({ initialVideos, initialHomeLayout, initialWorkshopsLayout }: Props) {
  const [videos, setVideos] = useState<Video[]>(initialVideos)
  const [layouts, setLayouts] = useState<{ home: Layout; workshops: Layout }>({
    home: initialHomeLayout,
    workshops: initialWorkshopsLayout,
  })
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const [form, setForm] = useState({ title: '', videoUrl: '', posterUrl: '', showOnHome: true, showOnWorkshops: true })
  const detected = form.videoUrl.trim() ? parseVideoEmbed(form.videoUrl) : null

  const fail = (err: unknown) => setMessage({ ok: false, text: err instanceof Error ? err.message : 'Failed.' })

  const saveLayout = async (page: 'home' | 'workshops', layout: Layout) => {
    const previous = layouts[page]
    setLayouts((l) => ({ ...l, [page]: layout }))
    setMessage(null)
    try {
      await api('/api/settings', 'PUT', page === 'home' ? { homeVideoLayout: layout } : { workshopsVideoLayout: layout })
      setMessage({ ok: true, text: 'Layout saved. The page now uses it.' })
    } catch (err) {
      setLayouts((l) => ({ ...l, [page]: previous }))
      fail(err)
    }
  }

  const addVideo = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setBusy(true)
    try {
      const { video } = await api('/api/video-testimonials', 'POST', form)
      setVideos((v) => [
        ...v,
        {
          id: video.id,
          title: video.title,
          videoUrl: video.videoUrl,
          posterUrl: video.posterUrl ?? '',
          thumb: videoPoster(video.videoUrl, video.posterUrl),
          active: video.active,
          showOnHome: video.showOnHome,
          showOnWorkshops: video.showOnWorkshops,
        },
      ])
      setForm({ title: '', videoUrl: '', posterUrl: '', showOnHome: true, showOnWorkshops: true })
      setMessage({ ok: true, text: 'Video added.' })
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  const patch = async (id: string, change: Partial<Video>) => {
    const previous = videos
    setVideos((list) => list.map((v) => (v.id === id ? { ...v, ...change } : v)))
    setMessage(null)
    try {
      await api(`/api/video-testimonials/${id}`, 'PUT', change)
    } catch (err) {
      setVideos(previous)
      fail(err)
    }
  }

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= videos.length) return
    const previous = videos
    const next = [...videos]
    ;[next[index], next[target]] = [next[target], next[index]]
    setVideos(next)
    setMessage(null)
    try {
      await Promise.all(
        [index, target].map((i) => api(`/api/video-testimonials/${next[i].id}`, 'PUT', { sortOrder: i }))
      )
    } catch (err) {
      setVideos(previous)
      fail(err)
    }
  }

  const remove = async (id: string) => {
    setBusy(true)
    setMessage(null)
    try {
      await api(`/api/video-testimonials/${id}`, 'DELETE')
      setVideos((list) => list.filter((v) => v.id !== id))
      setConfirmId(null)
      setMessage({ ok: true, text: 'Video removed.' })
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  const layoutPicker = (page: 'home' | 'workshops', title: string) => (
    <div className="form-field" style={{ marginBottom: 0 }}>
      <label>{title}</label>
      <div role="radiogroup" aria-label={title} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {(
          [
            ['grid', 'Columns', 'Each video gets its own column (up to 4 across)'],
            ['carousel', 'Carousel', 'Videos scroll sideways with arrows'],
          ] as const
        ).map(([value, label, hint]) => (
          <label
            key={value}
            style={{
              flex: '1 1 200px',
              cursor: 'pointer',
              padding: '12px 14px',
              borderRadius: '14px',
              border: `2px solid ${layouts[page] === value ? '#1E5F5F' : 'rgba(30, 95, 95, 0.18)'}`,
              background: layouts[page] === value ? '#EAF3EE' : '#fff',
            }}
          >
            <input
              type="radio"
              name={`layout-${page}`}
              value={value}
              checked={layouts[page] === value}
              onChange={() => saveLayout(page, value)}
              style={{ marginRight: '8px' }}
            />
            <strong>{label}</strong>
            <span style={{ display: 'block', fontSize: '12px', color: '#53616B', marginTop: '4px' }}>{hint}</span>
          </label>
        ))}
      </div>
    </div>
  )

  return (
    <>
      {message && <p style={noticeStyle(message.ok)}>{message.text}</p>}

      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Section Layout</h3>
        <div style={{ display: 'grid', gap: '18px' }}>
          {layoutPicker('home', 'Home page')}
          {layoutPicker('workshops', 'Workshops page')}
        </div>
      </div>

      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Add a Video</h3>
        <form onSubmit={addVideo} className="dash-form">
          <div className="form-field">
            <label htmlFor="vt-title">Title</label>
            <input
              id="vt-title"
              type="text"
              required
              placeholder="e.g. How Trager® Changed My Practice"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="vt-url">Video link</label>
            <input
              id="vt-url"
              type="url"
              required
              placeholder="https://… (YouTube, Vimeo, or a direct .mp4 link)"
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            />
            {detected && (
              <p style={{ fontSize: '12px', marginTop: '6px', color: detected.type === 'unknown' ? '#a83a26' : '#1E5F5F' }}>
                {TYPE_LABELS[detected.type]}
              </p>
            )}
          </div>
          <ImageUpload
            value={form.posterUrl}
            onChange={(url) => setForm({ ...form, posterUrl: url })}
            folder="video-thumbnails"
            label="Thumbnail (optional — YouTube links use their own)"
          />
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', margin: '4px 0 16px' }}>
            <label style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input type="checkbox" checked={form.showOnHome} onChange={(e) => setForm({ ...form, showOnHome: e.target.checked })} />
              Show on Home page
            </label>
            <label style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="checkbox"
                checked={form.showOnWorkshops}
                onChange={(e) => setForm({ ...form, showOnWorkshops: e.target.checked })}
              />
              Show on Workshops page
            </label>
          </div>
          <button type="submit" disabled={busy} className="dash-btn dash-btn-primary">
            {busy ? 'Adding…' : 'Add Video'}
          </button>
        </form>
      </div>

      <div className="dash-card">
        {videos.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No videos yet.</p>
            <p>The video sections stay hidden on the website until you add one.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Order', 'Video', 'Home', 'Workshops', 'Visible', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {videos.map((v, i) => (
                  <tr key={v.id}>
                    <td data-label="Order" style={{ whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="dash-btn dash-btn-outline dash-btn-sm"
                        onClick={() => move(i, -1)}
                        disabled={i === 0}
                        aria-label="Move up"
                      >
                        ↑
                      </button>{' '}
                      <button
                        type="button"
                        className="dash-btn dash-btn-outline dash-btn-sm"
                        onClick={() => move(i, 1)}
                        disabled={i === videos.length - 1}
                        aria-label="Move down"
                      >
                        ↓
                      </button>
                    </td>
                    <td data-label="Video" style={{ minWidth: '240px' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div
                          style={{
                            width: '88px',
                            height: '56px',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            flexShrink: 0,
                            background: 'linear-gradient(135deg, #1E5F5F, #2F383F)',
                          }}
                        >
                          {v.thumb && <img src={v.thumb} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="primary-cell">{v.title}</div>
                          <a
                            href={v.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: '11px', color: '#53616B', wordBreak: 'break-all' }}
                          >
                            {v.videoUrl.length > 48 ? v.videoUrl.slice(0, 48) + '…' : v.videoUrl}
                          </a>
                        </div>
                      </div>
                    </td>
                    <td data-label="Home">
                      <input
                        type="checkbox"
                        checked={v.showOnHome}
                        onChange={(e) => patch(v.id, { showOnHome: e.target.checked })}
                        aria-label={`Show ${v.title} on Home`}
                      />
                    </td>
                    <td data-label="Workshops">
                      <input
                        type="checkbox"
                        checked={v.showOnWorkshops}
                        onChange={(e) => patch(v.id, { showOnWorkshops: e.target.checked })}
                        aria-label={`Show ${v.title} on Workshops`}
                      />
                    </td>
                    <td data-label="Visible">
                      <span
                        className={`dash-badge ${v.active ? 'dash-badge-success' : 'dash-badge-neutral'}`}
                        role="button"
                        tabIndex={0}
                        style={{ cursor: 'pointer' }}
                        onClick={() => patch(v.id, { active: !v.active })}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && patch(v.id, { active: !v.active })}
                      >
                        {v.active ? 'Shown' : 'Hidden'}
                      </span>
                    </td>
                    <td data-label="Actions" style={{ whiteSpace: 'nowrap' }}>
                      {confirmId === v.id ? (
                        <>
                          <button type="button" className="dash-btn dash-btn-sm dash-btn-primary" disabled={busy} onClick={() => remove(v.id)}>
                            Confirm remove
                          </button>{' '}
                          <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" onClick={() => setConfirmId(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" onClick={() => setConfirmId(v.id)}>
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
