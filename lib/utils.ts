export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Basic shape check (something@domain.tld, no spaces). Not a deliverability check.
export function isValidEmail(value: unknown): boolean {
  return typeof value === 'string' && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(value.trim())
}

// Like formatCurrency but keeps cents when there are any ($72.50), so coupon
// discounts and totals are never silently rounded.
export function formatMoney(amount: number): string {
  const hasCents = Math.round(amount * 100) % 100 !== 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount)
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
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr)
  if (!isoMatch) return dateStr
  const [, year, month, day] = isoMatch
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

// "November 12 @ 9:30 am - November 15 @ 5:00 pm" when times are included,
// otherwise "March 1–March 3". Returns just the start when start === end.
export function formatDateRange(start: string, end: string): string {
  if (!end || end === start) return formatDate(start)
  return `${formatDate(start)}${start.includes('@') ? ' - ' : '–'}${formatDate(end)}`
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

// A stable reference derived from the registration id, so the checkout page,
// the Stripe success page and the admin all show the same number.
export function confirmationFromRegistrationId(id: string): string {
  return `JR-${id.slice(-8).toUpperCase()}`
}

const MONTH_NAMES =['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

// Reads the date part of free-text dates such as "November 12 @ 9:30 am",
// "April 17, 2026" or "2026-04-17" (anything after "@" is ignored). Without a
// year, the next upcoming occurrence is used. Returns null for text with no
// date in it (e.g. "5:00 pm"). Date.parse is avoided because browsers read
// "November 15 @ 5:00 pm" as the year 2001.
export function parseLooseDate(text: string | undefined, now: Date = new Date()): Date | null {
  if (!text) return null
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
  const m = /^([A-Za-z]+)\.?\s+(\d{1,2})(?:,?\s*(\d{4}))?/.exec(text)
  const month = m ? MONTH_NAMES.findIndex((name) => name.startsWith(m[1].toLowerCase().slice(0, 3))) : -1
  if (!m || month < 0) {
    return text.includes('@') ? null : (() => { const d = new Date(text); return isNaN(d.getTime()) ? null : d })()
  }
  const day = Number(m[2])
  let year = m[3] ? Number(m[3]) : now.getFullYear()
  let date = new Date(year, month, day)
  if (!m[3] && date.getTime() < now.getTime() - 24 * 60 * 60 * 1000) {
    year += 1
    date = new Date(year, month, day)
  }
  return date
}

// Parses the latest "end" date across a seminar's dates JSON. Returns null if
// no date could be parsed (admin-entered dates are free text and may not
// always be parseable — callers should treat null as "assume upcoming").
export function getSeminarLastEndDate(datesJson: string): Date | null {
  const dates = parseDates(datesJson)
  let latest: Date | null = null
  for (const d of dates) {
    const parsed = parseLooseDate(d.end) ?? parseLooseDate(d.start)
    if (parsed) {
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

// Validates an organizer-supplied registration link. Empty -> null; anything that
// isn't a plain http(s) URL throws, so a bad value can't become a clickable link.
export function normalizeExternalUrl(raw: unknown): string | null {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!value) return null
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error('External registration link must be a full URL starting with https://')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('External registration link must start with http:// or https://')
  }
  return url.toString()
}
