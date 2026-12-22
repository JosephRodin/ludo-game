// Helpers for the "upcoming workshop" cards (home page + workshops list).
import { formatDateRange, parseDates, parseLooseDate } from '@/lib/utils'
import { stripRichText } from '@/lib/richText'

export function cardDateText(datesJson: string): string {
  return parseDates(datesJson)
    .map((d) => formatDateRange(d.start, d.end))
    .join(' & ')
}

// Weekday + day-of-month for the first date, e.g. { weekday: 'THU', day: '12' }.
export function dateBadge(datesJson: string, now: Date = new Date()): { weekday: string; day: string } | null {
  const date = parseLooseDate(parseDates(datesJson)[0]?.start, now)
  if (!date) return null
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    day: String(date.getDate()),
  }
}

// "Name, 123 Street, City, ST 98115" -> bold name + "123 Street, City, ST"
// (the ZIP is dropped on cards). Locations without that shape stay whole.
export function venueParts(location: string): { name: string; address: string } {
  const parts = location.split(', ')
  if (parts.length >= 4) {
    return { name: parts[0], address: parts.slice(1).join(', ').replace(/\s+\d{5}(-\d{4})?$/, '') }
  }
  return { name: location, address: '' }
}

// First paragraph of the About text, cut at a word boundary.
export function cardExcerpt(about: string | null, max = 215): string {
  if (!about) return ''
  const first = stripRichText(about.split('\n\n')[0]).replace(/ – /g, ' - ')
  if (first.length <= max) return first
  const cut = first.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s-]+$/, '')} …`
}

const money2 = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function priceRangeText(from: number | null, to: number | null): string {
  if (from == null) return ''
  return to != null && to !== from ? `${money2(from)} – ${money2(to)}` : money2(from)
}
