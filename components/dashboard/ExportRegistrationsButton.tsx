'use client'

import { toCsv, downloadCsv, dateStampedFilename, type CsvValue } from '@/lib/csv'

interface Props {
  headers: string[]
  rows: CsvValue[][]
  filenamePrefix: string
  label?: string
}

export default function ExportRegistrationsButton({ headers, rows, filenamePrefix, label = 'Export CSV' }: Props) {
  const disabled = rows.length === 0

  const handleExport = () => {
    if (disabled) return
    const csv = toCsv(headers, rows)
    downloadCsv(dateStampedFilename(filenamePrefix), csv)
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={disabled}
      className="dash-btn dash-btn-outline"
      title={disabled ? 'No registrations to export' : undefined}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v12" />
        <path d="M7 10l5 5 5-5" />
        <path d="M4 19h16" />
      </svg>
      {label}
    </button>
  )
}
