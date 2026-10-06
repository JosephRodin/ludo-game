// Editor-defined extra sections for a workshop page, stored as JSON on
// Seminar.customSectionsJson. Each one renders after the standard sections
// (About, Schedule, What to Bring/Wear, Cancellation, CE) and before
// "Your Instructor".
export type CustomSectionStyle = 'text' | 'list' | 'box'

export interface CustomSection {
  id: string
  title: string
  style: CustomSectionStyle
  body: string
}

export const CUSTOM_SECTION_STYLES: { value: CustomSectionStyle; label: string; hint: string }[] = [
  { value: 'text', label: 'Text', hint: 'Paragraphs under a heading (like About This Course)' },
  { value: 'list', label: 'List', hint: 'One item per line, shown as a ruled list (like Course Schedule)' },
  { value: 'box', label: 'Highlight box', hint: 'A shaded call-out box (like Cancellation Policy)' },
]

export function newSectionId(): string {
  return `sec_${Math.random().toString(36).slice(2, 10)}`
}

// Tolerant parser: anything malformed is dropped rather than breaking the page.
export function parseCustomSections(json: string | null | undefined): CustomSection[] {
  try {
    const arr = JSON.parse(json || '[]')
    if (!Array.isArray(arr)) return []
    return arr
      .filter((s) => s && typeof s === 'object')
      .map((s, i) => ({
        id: typeof s.id === 'string' && s.id ? s.id : `sec_${i}`,
        title: typeof s.title === 'string' ? s.title.trim() : '',
        style: (['text', 'list', 'box'] as const).includes(s.style) ? (s.style as CustomSectionStyle) : 'text',
        body: typeof s.body === 'string' ? s.body : '',
      }))
      .filter((s) => s.title || s.body.trim())
  } catch {
    return []
  }
}

// For saving: validates the submitted JSON string and returns clean JSON.
export function sanitizeCustomSectionsJson(input: unknown): string {
  const raw = typeof input === 'string' ? input : JSON.stringify(input ?? [])
  return JSON.stringify(parseCustomSections(raw))
}
