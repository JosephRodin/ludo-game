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
      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {registrations.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px' }}>No registrations yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
              <thead>
                <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                  {['Name', 'Email', 'Seminar', 'Ticket', 'Qty', 'Total', 'Payment', 'Submitted', 'Actions'].map((h) => (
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
                {registrations.map((r, i) => {
                  const date = new Date(r.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  return (
                    <tr key={r.id} style={{ borderBottom: i < registrations.length - 1 ? '1px solid #e8e4dd' : 'none' }}>
                      <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '14px', color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {r.firstName} {r.lastName}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px' }}>
                        <a href={`mailto:${r.email}`} style={{ color: '#1E5F5F', textDecoration: 'none' }}>
                          {r.email}
                        </a>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px' }}>
                        <Link href={`/dashboard/seminars/${r.seminar.id}/registrants`} style={{ color: '#1E5F5F', textDecoration: 'none' }}>
                          {r.seminar.title}
                        </Link>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {r.ticketOption.name}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', textAlign: 'center' }}>{r.quantity}</td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#1E1E1E', fontWeight: 500 }}>
                        {formatCurrency(r.totalAmount)}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <PaymentStatusSelect registrationId={r.id} current={r.paymentStatus} colors={{ bg: '', color: '' }} />
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '12px', color: '#53616B', whiteSpace: 'nowrap' }}>{date}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <button
                          onClick={() => setDeleteTarget(r)}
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
