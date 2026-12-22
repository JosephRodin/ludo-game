'use client'

import { Fragment, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency, formatMoney, parseDates, formatDate } from '@/lib/utils'
import { getQuickDateRange, isWithinDateRange, type QuickDatePreset } from '@/lib/dateFilter'
import PaymentStatusSelect from './PaymentStatusSelect'
import DeleteConfirmModal from './DeleteConfirmModal'
import ExportRegistrationsButton from './ExportRegistrationsButton'
import GuestRow from './GuestRow'

interface Guest {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  licenseType: string | null
  stateLicense: string | null
}

interface Registration {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zip: string
  quantity: number
  totalAmount: number
  couponCode: string | null
  discountAmount: number
  licenseType: string | null
  stateLicense: string | null
  paymentStatus: string
  paymentDate: Date | null
  paymentAmount: number | null
  paymentMethod: string | null
  createdAt: Date
  seminar: {
    id: string
    title: string
    datesJson: string
    instructor: { name: string } | null
  }
  ticketOption: { name: string }
  guests: Guest[]
}

const DATE_PRESETS: { value: QuickDatePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
]

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: 'Unpaid',
  paid: 'Paid',
  refunded: 'Refunded',
  failed: 'Failed',
}

function formatShortDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function workshopDateDisplay(datesJson: string): string {
  const dates = parseDates(datesJson)
  if (!dates[0]) return ''
  return `${formatDate(dates[0].start)}${dates.length > 1 ? ` – ${formatDate(dates[dates.length - 1].end)}` : ''}`
}

const PAGE_SIZE = 10

export default function RegistrationList({ registrations }: { registrations: Registration[] }) {
  const router = useRouter()
  const [deleteTarget, setDeleteTarget] = useState<Registration | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [activePreset, setActivePreset] = useState<QuickDatePreset | 'custom' | 'all'>('all')

  const applyPreset = (preset: QuickDatePreset) => {
    const { from, to } = getQuickDateRange(preset)
    setFromDate(from)
    setToDate(to)
    setActivePreset(preset)
    setPage(1)
  }

  const clearDateFilter = () => {
    setFromDate('')
    setToDate('')
    setActivePreset('all')
    setPage(1)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return registrations.filter((r) => {
      const matchesSearch =
        !q ||
        `${r.firstName} ${r.lastName}`.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.seminar.title.toLowerCase().includes(q) ||
        (r.seminar.instructor?.name ?? '').toLowerCase().includes(q) ||
        r.guests.some(
          (g) =>
            `${g.firstName} ${g.lastName}`.toLowerCase().includes(q) ||
            g.email.toLowerCase().includes(q) ||
            g.phone.toLowerCase().includes(q)
        )
      const matchesStatus = statusFilter === 'all' || r.paymentStatus === statusFilter
      const matchesDate = isWithinDateRange(r.createdAt, fromDate, toDate)
      return matchesSearch && matchesStatus && matchesDate
    })
  }, [registrations, search, statusFilter, fromDate, toDate])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const paginated = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const goToPage = (p: number) => setPage(Math.min(Math.max(1, p), totalPages))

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

  // Max additional guests a single registration can have (MAX_QUANTITY - 1 in RegistrationFlow.tsx).
  const MAX_GUEST_COLUMNS = 3

  const exportHeaders = [
    'First Name',
    'Last Name',
    'Email',
    'Cell Phone',
    'Address',
    'City',
    'State',
    'Zip',
    'License',
    'Workshop',
    'Workshop Date',
    'Instructor',
    'Ticket',
    'Qty',
    'Total',
    'Coupon',
    'Discount',
    'Payment Status',
    'Payment Date',
    'Amount Paid',
    'Payment Method',
    'Submitted',
    ...Array.from({ length: MAX_GUEST_COLUMNS }, (_, i) => [
      `Guest ${i + 2} Name`,
      `Guest ${i + 2} Email`,
      `Guest ${i + 2} Phone`,
      `Guest ${i + 2} License`,
    ]).flat(),
  ]

  const exportRows = filtered.map((r) => [
    r.firstName,
    r.lastName,
    r.email,
    r.phone,
    r.address,
    r.city,
    r.state,
    r.zip,
    [r.licenseType, r.stateLicense].filter(Boolean).join(' '),
    r.seminar.title,
    workshopDateDisplay(r.seminar.datesJson),
    r.seminar.instructor?.name ?? '',
    r.ticketOption.name,
    r.quantity,
    formatMoney(r.totalAmount),
    r.couponCode ?? '',
    r.couponCode ? formatMoney(r.discountAmount) : '',
    PAYMENT_STATUS_LABELS[r.paymentStatus] ?? r.paymentStatus,
    r.paymentDate ? formatShortDate(r.paymentDate) : '',
    r.paymentAmount != null ? formatCurrency(r.paymentAmount) : '',
    r.paymentMethod ?? '',
    formatShortDate(r.createdAt),
    ...Array.from({ length: MAX_GUEST_COLUMNS }, (_, i) => {
      const guest = r.guests[i]
      return [
        guest ? `${guest.firstName} ${guest.lastName}` : '',
        guest?.email ?? '',
        guest?.phone ?? '',
        guest ? [guest.licenseType, guest.stateLicense].filter(Boolean).join(' ') : '',
      ]
    }).flat(),
  ])

  return (
    <>
      {/* Toolbar */}
      <div className="dash-toolbar">
        <input
          type="search"
          placeholder="Search by name, email, or workshop…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          className="dash-input"
          style={{ flex: '1 1 240px', minWidth: '180px' }}
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setPage(1)
          }}
          className="dash-select"
        >
          <option value="all">All Payment Statuses</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="refunded">Refunded</option>
          <option value="failed">Failed</option>
        </select>
        <span className="dash-toolbar-count">
          {filtered.length === 0
            ? `0 of ${registrations.length}`
            : `${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, filtered.length)} of ${filtered.length}`}
        </span>
        <div style={{ marginLeft: 'auto' }}>
          <ExportRegistrationsButton headers={exportHeaders} rows={exportRows} filenamePrefix="registrations-export" />
        </div>
      </div>

      {/* Date filter */}
      <div className="dash-toolbar">
        {DATE_PRESETS.map((preset) => (
          <button
            key={preset.value}
            onClick={() => applyPreset(preset.value)}
            className={`dash-btn dash-btn-sm ${activePreset === preset.value ? 'dash-btn-primary' : 'dash-btn-outline'}`}
          >
            {preset.label}
          </button>
        ))}
        <label className="dash-date-label">
          From
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value)
              setActivePreset('custom')
              setPage(1)
            }}
            className="dash-input"
          />
        </label>
        <label className="dash-date-label">
          To
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value)
              setActivePreset('custom')
              setPage(1)
            }}
            className="dash-input"
          />
        </label>
        {(fromDate || toDate) && (
          <button onClick={clearDateFilter} className="dash-btn dash-btn-outline dash-btn-sm">
            Clear Filter
          </button>
        )}
      </div>

      <div className="dash-card">
        {filtered.length === 0 ? (
          <div className="dash-empty">
            <p className="title">
              {registrations.length === 0 ? 'No registrations yet.' : 'No registrations match your filters.'}
            </p>
            {registrations.length > 0 && (
              <button
                onClick={() => {
                  setSearch('')
                  setStatusFilter('all')
                  clearDateFilter()
                }}
                className="dash-btn dash-btn-outline dash-btn-sm"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table" style={{ minWidth: '1800px' }}>
              <thead>
                <tr>
                  {[
                    'Name',
                    'Email',
                    'Phone',
                    'License',
                    'Workshop',
                    'Date',
                    'Instructor',
                    'Ticket',
                    'Qty',
                    'Total',
                    'Coupon',
                    'Payment Status',
                    'Payment Date',
                    'Amount Paid',
                    'Method',
                    'Submitted',
                    'Actions',
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((r) => {
                  const date = formatShortDate(r.createdAt)
                  return (
                    <Fragment key={r.id}>
                      <tr>
                        <td data-label="Name" style={{ fontWeight: 600, color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                          {r.firstName} {r.lastName}
                        </td>
                        <td data-label="Email">
                          <a href={`mailto:${r.email}`} className="cell-link">{r.email}</a>
                        </td>
                        <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>{r.phone}</td>
                        <td data-label="License">
                          {r.licenseType ? (
                            <div>
                              <div>{r.licenseType}</div>
                              {r.stateLicense && (
                                <div style={{ color: '#8a9299', fontSize: '11px' }}>{r.stateLicense}</div>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: '#B7BFC4' }}>—</span>
                          )}
                        </td>
                        <td data-label="Workshop">
                          <Link href={`/dashboard/seminars/${r.seminar.id}/registrants`} className="cell-link">
                            {r.seminar.title}
                          </Link>
                        </td>
                        <td data-label="Date" style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                          {workshopDateDisplay(r.seminar.datesJson) || <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        <td data-label="Instructor" style={{ whiteSpace: 'nowrap' }}>
                          {r.seminar.instructor?.name ?? <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        <td data-label="Ticket" style={{ whiteSpace: 'nowrap' }}>{r.ticketOption.name}</td>
                        <td data-label="Qty" style={{ textAlign: 'center' }}>{r.quantity}</td>
                        <td data-label="Total" style={{ color: '#1E1E1E', fontWeight: 600 }}>{formatMoney(r.totalAmount)}</td>
                        <td data-label="Coupon" style={{ whiteSpace: 'nowrap' }}>
                          {r.couponCode ? (
                            <>
                              <strong>{r.couponCode}</strong>
                              <span style={{ color: '#53616B' }}> (−{formatMoney(r.discountAmount)})</span>
                            </>
                          ) : (
                            <span style={{ color: '#B7BFC4' }}>—</span>
                          )}
                        </td>
                        <td data-label="Payment Status">
                          <PaymentStatusSelect registrationId={r.id} current={r.paymentStatus} />
                        </td>
                        <td data-label="Payment Date" style={{ whiteSpace: 'nowrap' }}>
                          {r.paymentDate ? formatShortDate(r.paymentDate) : <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        <td data-label="Amount Paid" style={{ whiteSpace: 'nowrap' }}>
                          {r.paymentAmount != null ? formatCurrency(r.paymentAmount) : <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        <td data-label="Method" style={{ whiteSpace: 'nowrap' }}>
                          {r.paymentMethod ?? <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        <td data-label="Submitted" style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{date}</td>
                        <td data-label="Actions">
                          <button onClick={() => setDeleteTarget(r)} className="dash-btn dash-btn-danger dash-btn-sm">
                            Delete
                          </button>
                        </td>
                      </tr>
                      {r.guests.map((guest, i) => (
                        <GuestRow key={guest.id} guest={guest} label={`Guest ${i + 2}`} variant="global" />
                      ))}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > PAGE_SIZE && (
          <div className="dash-pagination">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="dash-btn dash-btn-outline dash-btn-sm"
            >
              ← Prev
            </button>
            <span className="dash-pagination-info">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="dash-btn dash-btn-outline dash-btn-sm"
            >
              Next →
            </button>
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
