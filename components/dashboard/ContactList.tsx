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
      <div className="dash-toolbar">
        <label className="dash-date-label">
          Submitted from
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="dash-input" />
        </label>
        <label className="dash-date-label">
          to
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="dash-input" />
        </label>
        {(fromDate || toDate) && (
          <button onClick={() => { setFromDate(''); setToDate('') }} className="dash-btn dash-btn-outline dash-btn-sm">
            Clear
          </button>
        )}
        <span className="dash-toolbar-count">
          {filtered.length} of {submissions.length}
        </span>
      </div>

      <div className="dash-card">
        {filtered.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No contact submissions match your filters.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table" style={{ minWidth: '900px' }}>
              <thead>
                <tr>
                  {['Name', 'Email', 'Phone', 'Reason', 'Message', 'Submitted', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub) => {
                  const date = new Date(sub.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  return (
                    <tr key={sub.id}>
                      <td data-label="Name" style={{ fontWeight: 600, color: '#1E1E1E', whiteSpace: 'nowrap' }}>{sub.name}</td>
                      <td data-label="Email">
                        <a href={`mailto:${sub.email}`} className="cell-link">{sub.email}</a>
                      </td>
                      <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>{sub.phone ?? '—'}</td>
                      <td data-label="Reason">{sub.reason ?? '—'}</td>
                      <td data-label="Message" style={{ maxWidth: '320px' }}>
                        <div className="dash-line-clamp-3">{sub.message}</div>
                      </td>
                      <td data-label="Submitted" style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{date}</td>
                      <td data-label="Actions">
                        <button onClick={() => setDeleteTarget(sub)} className="dash-btn dash-btn-danger dash-btn-sm">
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
