'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { isWithinDateRange } from '@/lib/dateFilter'
import AppointmentStatusSelect from './AppointmentStatusSelect'
import DeleteConfirmModal from './DeleteConfirmModal'

interface Appointment {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  serviceRequested: string
  preferredDate: string | null
  preferredTime: string | null
  status: string
  notes: string | null
  createdAt: Date
}

export default function AppointmentList({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter()
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filtered = useMemo(
    () => appointments.filter((a) => isWithinDateRange(a.createdAt, fromDate, toDate)),
    [appointments, fromDate, toDate]
  )

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/appointments/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setDeleteTarget(null)
      router.refresh()
    } catch {
      // leave modal open with target set; user can retry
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
          {filtered.length} of {appointments.length}
        </span>
      </div>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px' }}>
              No appointment requests match your filters.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1050px' }}>
              <thead>
                <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                  {['Name', 'Email', 'Phone', 'Service', 'Preferred', 'Notes', 'Status', 'Submitted', 'Actions'].map((h) => (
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
                {filtered.map((appt, i) => {
                  const date = new Date(appt.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  const preferred = [appt.preferredDate, appt.preferredTime].filter(Boolean).join(' · ')
                  return (
                    <tr key={appt.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid #e8e4dd' : 'none' }}>
                      <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '14px', color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {appt.firstName} {appt.lastName}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px' }}>
                        <a href={`mailto:${appt.email}`} style={{ color: '#1E5F5F', textDecoration: 'none' }}>
                          {appt.email}
                        </a>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {appt.phone}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#1E1E1E' }}>
                        {appt.serviceRequested}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {preferred || '—'}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', maxWidth: '200px' }}>
                        {appt.notes ? (
                          <div style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {appt.notes}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <AppointmentStatusSelect appointmentId={appt.id} current={appt.status} />
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '12px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {date}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <button
                          onClick={() => setDeleteTarget(appt)}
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
          title="Delete this appointment request?"
          message={`This will permanently delete the request from ${deleteTarget.firstName} ${deleteTarget.lastName}. This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          confirming={deleting}
        />
      )}
    </>
  )
}
