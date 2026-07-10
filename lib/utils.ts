export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  return dateStr
}

export function parseDates(datesJson: string): Array<{ label: string; start: string; end: string }> {
  try {
    return JSON.parse(datesJson)
  } catch {
    return []
  }
}

export function parseGallery(galleryJson: string): string[] {
  try {
    return JSON.parse(galleryJson)
  } catch {
    return []
  }
}

export function generateConfirmationNumber(): string {
  const year = new Date().getFullYear()
  const rand = Math.floor(1000 + Math.random() * 9000)
  const month = String(new Date().getMonth() + 1).padStart(2, '0')
  return `JR-${year}-${month}-${rand}`
}

// Parses the latest "end" date across a seminar's dates JSON. Returns null if
// no date could be parsed (admin-entered dates are free text and may not
// always be parseable — callers should treat null as "assume upcoming").
export function getSeminarLastEndDate(datesJson: string): Date | null {
  const dates = parseDates(datesJson)
  let latest: Date | null = null
  for (const d of dates) {
    const parsed = new Date(d.end || d.start)
    if (!isNaN(parsed.getTime())) {
      if (!latest || parsed > latest) latest = parsed
    }
  }
  return latest
}

export function isSeminarUpcoming(datesJson: string): boolean {
  const lastEnd = getSeminarLastEndDate(datesJson)
  if (!lastEnd) return true
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return lastEnd >= today
}
