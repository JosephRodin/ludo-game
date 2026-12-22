export function isWithinDateRange(date: Date | string, from?: string, to?: string): boolean {
  const d = new Date(date)
  if (isNaN(d.getTime())) return true
  if (from) {
    const fromDate = new Date(from)
    if (!isNaN(fromDate.getTime()) && d < fromDate) return false
  }
  if (to) {
    const toDate = new Date(to)
    if (!isNaN(toDate.getTime())) {
      toDate.setHours(23, 59, 59, 999)
      if (d > toDate) return false
    }
  }
  return true
}

export type QuickDatePreset = 'today' | '7d' | '30d'

function toDateInputValue(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// "Last N Days" is an N-day window ending today (inclusive of both ends).
export function getQuickDateRange(preset: QuickDatePreset): { from: string; to: string } {
  const now = new Date()
  const to = toDateInputValue(now)
  const daysBack = preset === 'today' ? 0 : preset === '7d' ? 6 : 29
  const fromDate = new Date(now)
  fromDate.setDate(fromDate.getDate() - daysBack)
  return { from: toDateInputValue(fromDate), to }
}
