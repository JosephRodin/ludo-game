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
          {filtered.length} of {appointments.length}
        </span>
      </div>

      <div className="dash-card">
        {filtered.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No appointment requests match your filters.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table" style={{ minWidth: '1050px' }}>
              <thead>
                <tr>
                  {['Name', 'Email', 'Phone', 'Service', 'Preferred', 'Notes', 'Status', 'Submitted', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((appt) => {
                  const date = new Date(appt.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  const preferred = [appt.preferredDate, appt.preferredTime].filter(Boolean).join(' · ')
                  return (
                    <tr key={appt.id}>
                      <td data-label="Name" style={{ fontWeight: 600, color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {appt.firstName} {appt.lastName}
                      </td>
                      <td data-label="Email">
                        <a href={`mailto:${appt.email}`} className="cell-link">{appt.email}</a>
                      </td>
                      <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>{appt.phone}</td>
                      <td data-label="Service" style={{ color: '#1E1E1E' }}>{appt.serviceRequested}</td>
                      <td data-label="Preferred" style={{ whiteSpace: 'nowrap' }}>{preferred || '—'}</td>
                      <td data-label="Notes" style={{ maxWidth: '200px' }}>
                        {appt.notes ? <div className="dash-line-clamp-2">{appt.notes}</div> : '—'}
                      </td>
                      <td data-label="Status">
                        <AppointmentStatusSelect appointmentId={appt.id} current={appt.status} />
                      </td>
                      <td data-label="Submitted" style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{date}</td>
                      <td data-label="Actions">
                        <button onClick={() => setDeleteTarget(appt)} className="dash-btn dash-btn-danger dash-btn-sm">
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
