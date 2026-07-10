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
