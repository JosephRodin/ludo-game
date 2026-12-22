export type CsvValue = string | number | null | undefined

export function escapeCsvValue(value: CsvValue): string {
  const str = value === null || value === undefined ? '' : String(value)
  if (/["\n,\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function toCsv(headers: string[], rows: CsvValue[][]): string {
  const lines = [headers.map(escapeCsvValue).join(',')]
  for (const row of rows) {
    lines.push(row.map(escapeCsvValue).join(','))
  }
  // CRLF line endings + a UTF-8 BOM (added at download time) keep Excel happy.
  return lines.join('\r\n')
}

export function downloadCsv(filename: string, csvContent: string): void {
  const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function dateStampedFilename(prefix: string): string {
  const today = new Date().toISOString().slice(0, 10) // YYYY-MM-DD
  return `${prefix}-${today}.csv`
}
