'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { isWithinDateRange } from '@/lib/dateFilter'
import DeleteConfirmModal from './DeleteConfirmModal'

interface Contact {
  id: string
  name: string
  email: string
  phone: string | null
  reason: string | null
  message: string
  createdAt: Date
}

export default function ContactList({ submissions }: { submissions: Contact[] }) {
  const router = useRouter()
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filtered = useMemo(
    () => submissions.filter((s) => isWithinDateRange(s.createdAt, fromDate, toDate)),
    [submissions, fromDate, toDate]
  )

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/contact/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setDeleteTarget(null)
      router.refresh()
    } catch {
      // leave modal open; user can retry
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#53616B' }}>
          Submitted from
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
        {(fromDate || toDate) && (
          <button
            onClick={() => { setFromDate(''); setToDate('') }}
            style={{ fontSize: '12px', color: '#1E5F5F', background: 'none', border: '1px solid #1E5F5F', padding: '6px 14px', cursor: 'pointer' }}
          >
            Clear
          </button>
        )}
        <span style={{ fontSize: '12px', color: '#8a9299' }}>
          {filtered.length} of {submissions.length}
        </span>
      </div>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px' }}>
              No contact submissions match your filters.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
              <thead>
                <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                  {['Name', 'Email', 'Phone', 'Reason', 'Message', 'Submitted', 'Actions'].map((h) => (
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
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub, i) => {
                  const date = new Date(sub.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  return (
                    <tr key={sub.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid #e8e4dd' : 'none' }}>
                      <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '14px', color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {sub.name}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px' }}>
                        <a href={`mailto:${sub.email}`} style={{ color: '#1E5F5F', textDecoration: 'none' }}>
                          {sub.email}
                        </a>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {sub.phone ?? '—'}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B' }}>
                        {sub.reason ?? '—'}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', maxWidth: '320px' }}>
                        <div style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {sub.message}
                        </div>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '12px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {date}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <button
                          onClick={() => setDeleteTarget(sub)}
                          style={{
                            fontSize: '11px',
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: '#c0392b',
                            background: 'transparent',
                            border: '1px solid #c0392b',
                            padding: '4px 12px',
                            cursor: 'pointer',
                            fontFamily: 'Montserrat, sans-serif',
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTarget && (
        <DeleteConfirmModal
          title="Delete this contact submission?"
          message={`This will permanently delete the submission from ${deleteTarget.name}. This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          confirming={deleting}
        />
      )}
    </>
  )
}
