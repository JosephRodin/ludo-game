'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import EditGuestModal from './EditGuestModal'

interface GuestData {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  licenseType: string | null
  stateLicense: string | null
}

interface Props {
  guest: GuestData
  label: string
  /** Column layout of the parent table, so this row's <td>s line up. */
  variant: 'registrants' | 'global'
}

export default function GuestRow({ guest, label, variant }: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)

  const nameCell = (
    <td data-label="Name">
      <div style={{ fontSize: '13px', color: '#53616B', paddingLeft: '14px' }}>
        <span style={{ color: '#8a9299' }}>↳ {label}</span> {guest.firstName} {guest.lastName}
      </div>
    </td>
  )
  const emailCell = (
    <td data-label="Email">
      <a href={`mailto:${guest.email}`} className="cell-link">{guest.email}</a>
    </td>
  )
  const phoneCell = (
    <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>
      <a href={`tel:${guest.phone}`} className="cell-link">{guest.phone}</a>
    </td>
  )
  const licenseCell = (
    <td data-label="License">
      {guest.licenseType ? (
        <div>
          <div>{guest.licenseType}</div>
          {guest.stateLicense && (
            <div style={{ color: '#8a9299', fontSize: '11px' }}>{guest.stateLicense}</div>
          )}
        </div>
      ) : (
        <span style={{ color: '#B7BFC4' }}>—</span>
      )}
    </td>
  )
  const actionsCell = (
    <td data-label="Actions">
      <button onClick={() => setEditing(true)} className="dash-btn dash-btn-outline dash-btn-sm">
        Edit
      </button>
    </td>
  )
  const blank = (label: string) => <td data-label={label}></td>

  return (
    <>
      <tr style={{ background: 'rgba(122, 158, 126, 0.05)' }}>
        {nameCell}
        {emailCell}
        {phoneCell}
        {variant === 'registrants' ? (
          <>
            {blank('Address')}
            {licenseCell}
            {blank('Ticket')}
            {blank('Qty')}
            {blank('Amount')}
            {blank('Payment Status')}
            {blank('Payment Date')}
            {blank('Amount Paid')}
            {blank('Method')}
            {blank('Registered')}
          </>
        ) : (
          <>
            {licenseCell}
            {blank('Workshop')}
            {blank('Date')}
            {blank('Instructor')}
            {blank('Ticket')}
            {blank('Qty')}
            {blank('Total')}
            {blank('Payment Status')}
            {blank('Payment Date')}
            {blank('Amount Paid')}
            {blank('Method')}
            {blank('Submitted')}
          </>
        )}
        {actionsCell}
      </tr>

      {editing && (
        <EditGuestModal
          guest={guest}
          onClose={() => setEditing(false)}
          onSaved={() => router.refresh()}
        />
      )}
    </>
  )
}
