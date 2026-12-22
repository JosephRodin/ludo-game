'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { parseDates, formatDate, getSeminarLastEndDate, isSeminarUpcoming } from '@/lib/utils'
import { isWithinDateRange } from '@/lib/dateFilter'

interface Seminar {
  id: string
  title: string
  status: string
  level: string | null
  location: string
  instructor: { name: string } | null
  organizer: string | null
  externalRegistrationUrl: string | null
  datesJson: string
  createdAt: Date
  _count: { registrations: number }
}

const STATUS_BADGE: Record<string, string> = {
  published: 'dash-badge-success',
  approved: 'dash-badge-info',
  draft: 'dash-badge-warning',
}

const STATUS_LABELS: Record<string, string> = {
  published: 'Published',
  approved: 'Approved',
  draft: 'Draft',
}

export default function SeminarList({ seminars }: { seminars: Seminar[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [cloningId, setCloningId] = useState<string | null>(null)
  const [cloneError, setCloneError] = useState<string | null>(null)
  const [savingTemplateId, setSavingTemplateId] = useState<string | null>(null)

  const handleClone = async (seminarId: string) => {
    setCloningId(seminarId)
    setCloneError(null)
    try {
      const res = await fetch(`/api/seminars/${seminarId}/clone`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to clone workshop')
      router.push(`/dashboard/seminars/${data.seminar.id}/edit`)
    } catch (err) {
      setCloneError(err instanceof Error ? err.message : 'Failed to clone workshop')
      setCloningId(null)
    }
  }

  const handleSaveAsTemplate = async (seminarId: string) => {
    setSavingTemplateId(seminarId)
    setCloneError(null)
    try {
      const res = await fetch(`/api/seminars/${seminarId}/save-as-template`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save as template')
      router.push(`/dashboard/templates/${data.template.id}/edit`)
    } catch (err) {
      setCloneError(err instanceof Error ? err.message : 'Failed to save as template')
      setSavingTemplateId(null)
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let result = seminars.filter((s) => {
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        (s.instructor?.name.toLowerCase().includes(q) ?? false) ||
        (s.organizer?.toLowerCase().includes(q) ?? false)
      const matchesStatus =
        statusFilter === 'all' || s.status === statusFilter
      const eventDate = getSeminarLastEndDate(s.datesJson)
      const matchesDate = !eventDate || isWithinDateRange(eventDate, fromDate, toDate)
      return matchesSearch && matchesStatus && matchesDate
    })
    result = [...result].sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      return sort === 'newest' ? -diff : diff
    })
    return result
  }, [seminars, search, statusFilter, sort, fromDate, toDate])

  return (
    <>
      {cloneError && (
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
          {cloneError}
        </p>
      )}
      {/* Toolbar */}
      <div className="dash-toolbar">
        <input
          type="search"
          placeholder="Search by title, instructor or organizer…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="dash-input"
          style={{ flex: '1 1 220px', minWidth: '180px' }}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="dash-select">
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="approved">Approved</option>
          <option value="draft">Draft</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')} className="dash-select">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
        <label className="dash-date-label">
          Event from
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="dash-input" />
        </label>
        <label className="dash-date-label">
          to
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="dash-input" />
        </label>
        <span className="dash-toolbar-count">
          {filtered.length} of {seminars.length}
        </span>
      </div>

      {/* Table */}
      <div className="dash-card">
        {filtered.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No workshops match your filters.</p>
            <button
              onClick={() => { setSearch(''); setStatusFilter('all'); setFromDate(''); setToDate('') }}
              className="dash-btn dash-btn-outline dash-btn-sm"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Title', 'Dates', 'Location', 'Instructor', 'Organizer', 'Status', 'Timing', 'Registrations', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((seminar) => {
                  const dates = parseDates(seminar.datesJson)
                  const dateDisplay = dates[0]?.start ? formatDate(dates[0].start) : '-'
                  const upcoming = isSeminarUpcoming(seminar.datesJson)
                  return (
                    <tr key={seminar.id}>
                      <td data-label="Title">
                        <div className="primary-cell">{seminar.title}</div>
                        {seminar.level && <div style={{ fontSize: '11px', color: '#53616B' }}>{seminar.level}</div>}
                      </td>
                      <td data-label="Dates" style={{ whiteSpace: 'nowrap' }}>{dateDisplay}</td>
                      <td data-label="Location" style={{ maxWidth: '160px' }}>{seminar.location}</td>
                      <td data-label="Instructor" style={{ whiteSpace: 'nowrap' }}>{seminar.instructor?.name ?? '-'}</td>
                      <td data-label="Organizer" style={{ whiteSpace: 'nowrap' }}>
                        {seminar.organizer || 'Joseph Rodin'}
                        {seminar.externalRegistrationUrl && (
                          <div style={{ fontSize: '11px', color: '#53616B' }}>External checkout</div>
                        )}
                      </td>
                      <td data-label="Status">
                        <span className={`dash-badge ${STATUS_BADGE[seminar.status] ?? 'dash-badge-neutral'}`}>
                          {STATUS_LABELS[seminar.status] ?? seminar.status}
                        </span>
                      </td>
                      <td data-label="Timing">
                        <span className={`dash-badge ${upcoming ? 'dash-badge-success' : 'dash-badge-neutral'}`}>
                          {upcoming ? 'Upcoming' : 'Past'}
                        </span>
                      </td>
                      <td data-label="Registrations" style={{ textAlign: 'center' }}>
                        <Link href={`/dashboard/seminars/${seminar.id}/registrants`} className="cell-link" style={{ fontSize: '15px' }}>
                          {seminar._count.registrations}
                        </Link>
                      </td>
                      <td data-label="Actions">
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <Link href={`/dashboard/seminars/${seminar.id}/edit`} className="dash-btn dash-btn-outline dash-btn-sm">
                            Edit
                          </Link>
                          <button
                            onClick={() => handleClone(seminar.id)}
                            disabled={cloningId === seminar.id}
                            className="dash-btn dash-btn-outline dash-btn-sm"
                            title="Create a draft copy of this workshop to reuse its content"
                          >
                            {cloningId === seminar.id ? 'Cloning…' : 'Clone'}
                          </button>
                          <button
                            onClick={() => handleSaveAsTemplate(seminar.id)}
                            disabled={savingTemplateId === seminar.id}
                            className="dash-btn dash-btn-outline dash-btn-sm"
                            title="Save this workshop's content as a reusable template"
                          >
                            {savingTemplateId === seminar.id ? 'Saving…' : 'Save as Template'}
                          </button>
                          <Link href={`/dashboard/seminars/${seminar.id}/registrants`} className="dash-btn dash-btn-ghost dash-btn-sm">
                            Registrants
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
