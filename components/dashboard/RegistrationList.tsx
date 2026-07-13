'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import PaymentStatusSelect from './PaymentStatusSelect'
import DeleteConfirmModal from './DeleteConfirmModal'

interface Registration {
  id: string
  firstName: string
  lastName: string
  email: string
  quantity: number
  totalAmount: number
  paymentStatus: string
  createdAt: Date
  seminar: { id: string; title: string }
  ticketOption: { name: string }
}

export default function RegistrationList({ registrations }: { registrations: Registration[] }) {
  const router = useRouter()
  const [deleteTarget, setDeleteTarget] = useState<Registration | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/registrations/${deleteTarget.id}`, { method: 'DELETE' })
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
      <div className="dash-card">
        {registrations.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No registrations yet.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table" style={{ minWidth: '1000px' }}>
              <thead>
                <tr>
                  {['Name', 'Email', 'Seminar', 'Ticket', 'Qty', 'Total', 'Payment', 'Submitted', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registrations.map((r) => {
                  const date = new Date(r.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  return (
                    <tr key={r.id}>
                      <td data-label="Name" style={{ fontWeight: 600, color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {r.firstName} {r.lastName}
                      </td>
                      <td data-label="Email">
                        <a href={`mailto:${r.email}`} className="cell-link">{r.email}</a>
                      </td>
                      <td data-label="Seminar">
                        <Link href={`/dashboard/seminars/${r.seminar.id}/registrants`} className="cell-link">
                          {r.seminar.title}
                        </Link>
                      </td>
                      <td data-label="Ticket" style={{ whiteSpace: 'nowrap' }}>{r.ticketOption.name}</td>
                      <td data-label="Qty" style={{ textAlign: 'center' }}>{r.quantity}</td>
                      <td data-label="Total" style={{ color: '#1E1E1E', fontWeight: 600 }}>{formatCurrency(r.totalAmount)}</td>
                      <td data-label="Payment">
                        <PaymentStatusSelect registrationId={r.id} current={r.paymentStatus} colors={{ bg: '', color: '' }} />
                      </td>
                      <td data-label="Submitted" style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{date}</td>
                      <td data-label="Actions">
                        <button onClick={() => setDeleteTarget(r)} className="dash-btn dash-btn-danger dash-btn-sm">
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
          title="Delete this registration?"
          message={`This will permanently delete the registration from ${deleteTarget.firstName} ${deleteTarget.lastName}. This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          confirming={deleting}
        />
      )}
    </>
  )
}
