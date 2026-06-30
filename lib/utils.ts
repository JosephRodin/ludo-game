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
