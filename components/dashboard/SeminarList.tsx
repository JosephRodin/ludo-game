'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { parseDates, getSeminarLastEndDate, isSeminarUpcoming } from '@/lib/utils'
import { isWithinDateRange } from '@/lib/dateFilter'

interface Seminar {
  id: string
  title: string
  status: string
  level: string | null
  location: string
  instructor: { name: string } | null
  datesJson: string
  createdAt: Date
  _count: { registrations: number }
}

const statusColors: Record<string, { bg: string; text: string }> = {
  published: { bg: '#D8EBD9', text: '#2e7d32' },
  approved:  { bg: '#D8EBD9', text: '#1E5F5F' },
  draft:     { bg: '#fff3cd', text: '#856404' },
}

const STATUS_LABELS: Record<string, string> = {
  published: 'Published',
  approved: 'Approved',
  draft: 'Draft',
}

export default function SeminarList({ seminars }: { seminars: Seminar[] }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let result = seminars.filter((s) => {
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        (s.instructor?.name.toLowerCase().includes(q) ?? false)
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
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '24px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <input
          type="search"
          placeholder="Search by title or instructor…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: '1 1 220px',
            padding: '8px 14px',
            fontSize: '13px',
            border: '1px solid #C8BDA5',
            background: '#FDFAF6',
            color: '#1E1E1E',
            outline: 'none',
            minWidth: '180px',
          }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: '8px 14px',
            fontSize: '13px',
            border: '1px solid #C8BDA5',
            background: '#FDFAF6',
            color: '#1E1E1E',
            cursor: 'pointer',
          }}
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="approved">Approved</option>
          <option value="draft">Draft</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')}
          style={{
            padding: '8px 14px',
            fontSize: '13px',
            border: '1px solid #C8BDA5',
            background: '#FDFAF6',
            color: '#1E1E1E',
            cursor: 'pointer',
          }}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#53616B' }}>
          Event from
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            style={{ padding: '7px 10px', fontSize: '13px', border: '1px solid #C8BDA5', background: '#FDFAF6', color: '#1E1E1E' }}
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#53616B' }}>
          to
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            style={{ padding: '7px 10px', fontSize: '13px', border: '1px solid #C8BDA5', background: '#FDFAF6', color: '#1E1E1E' }}
          />
        </label>
        <span style={{ fontSize: '12px', color: '#8a9299', whiteSpace: 'nowrap' }}>
          {filtered.length} of {seminars.length}
        </span>
      </div>

      {/* Table */}
      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', marginBottom: '8px' }}>
              No seminars match your filters.
            </p>
            <button
              onClick={() => { setSearch(''); setStatusFilter('all'); setFromDate(''); setToDate('') }}
              style={{
                fontSize: '12px',
                color: '#1E5F5F',
                background: 'none',
                border: '1px solid #1E5F5F',
                padding: '6px 16px',
                cursor: 'pointer',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                {['Title', 'Dates', 'Location', 'Instructor', 'Status', 'Timing', 'Registrations', 'Actions'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '12px 20px',
                      textAlign: 'left',
                      fontSize: '11px',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: '#53616B',
                      fontWeight: 500,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((seminar, i) => {
                const dates = parseDates(seminar.datesJson)
                const dateDisplay = dates[0]?.start ?? '—'
                const colors = statusColors[seminar.status] ?? statusColors.draft
                return (
                  <tr
                    key={seminar.id}
                    style={{ borderBottom: i < filtered.length - 1 ? '1px solid #e8e4dd' : 'none' }}
                  >
                    <td style={{ padding: '16px 20px' }}>
                      <div
                        style={{
                          fontFamily: '"Cormorant Garamond", serif',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#1E1E1E',
                          marginBottom: '2px',
                        }}
                      >
                        {seminar.title}
                      </div>
                      {seminar.level && (
                        <div style={{ fontSize: '11px', color: '#53616B' }}>{seminar.level}</div>
                      )}
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                      {dateDisplay}
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B', maxWidth: '160px' }}>
                      {seminar.location}
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                      {seminar.instructor?.name ?? '—'}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          background: colors.bg,
                          color: colors.text,
                          padding: '3px 10px',
                          fontSize: '11px',
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          borderRadius: '2px',
                        }}
                      >
                        {STATUS_LABELS[seminar.status] ?? seminar.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          background: isSeminarUpcoming(seminar.datesJson) ? '#D8EBD9' : '#e9ecef',
                          color: isSeminarUpcoming(seminar.datesJson) ? '#2e7d32' : '#495057',
                          padding: '3px 10px',
                          fontSize: '11px',
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          borderRadius: '2px',
                        }}
                      >
                        {isSeminarUpcoming(seminar.datesJson) ? 'Upcoming' : 'Past'}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '16px 20px',
                        fontSize: '13px',
                        color: '#1E5F5F',
                        fontWeight: 500,
                        textAlign: 'center',
                      }}
                    >
                      <Link
                        href={`/dashboard/seminars/${seminar.id}/registrants`}
                        style={{ color: '#1E5F5F', textDecoration: 'none', fontWeight: 600, fontSize: '15px' }}
                      >
                        {seminar._count.registrations}
                      </Link>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link
                          href={`/dashboard/seminars/${seminar.id}/edit`}
                          style={{
                            fontSize: '11px',
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: '#1E5F5F',
                            textDecoration: 'none',
                            border: '1px solid #1E5F5F',
                            padding: '4px 12px',
                          }}
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/dashboard/seminars/${seminar.id}/registrants`}
                          style={{
                            fontSize: '11px',
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: '#53616B',
                            textDecoration: 'none',
                            border: '1px solid #C8BDA5',
                            padding: '4px 12px',
                          }}
                        >
                          Registrants
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
