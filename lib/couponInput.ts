import { normalizeCouponCode } from '@/lib/coupons'

export interface CouponInputData {
  code: string
  discountType: 'fixed' | 'percent'
  value: number
  seminarIds: string[]
  ticketOptionIds: string[]
  startsAt: Date | null
  expiresAt: Date | null
  maxUses: number | null
  active: boolean
  note: string | null
}

// Parses/validates the admin coupon form payload. Returns either the data to
// save or an error string.
export function parseCouponInput(
  body: Record<string, unknown>
): { ok: true; data: CouponInputData } | { ok: false; error: string } {
  const code = normalizeCouponCode(body.code)
  if (!code) return { ok: false, error: 'Code is required' }
  if (!/^[A-Z0-9_-]{2,40}$/.test(code)) {
    return { ok: false, error: 'Code may only contain letters, numbers, hyphens and underscores' }
  }
  const discountType = body.discountType
  if (discountType !== 'fixed' && discountType !== 'percent') {
    return { ok: false, error: 'Discount type must be fixed or percent' }
  }
  const value = Number(body.value)
  if (!Number.isFinite(value) || value <= 0) return { ok: false, error: 'Value must be greater than 0' }
  if (discountType === 'percent' && value > 100) return { ok: false, error: 'Percent cannot exceed 100' }

  const strArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  const date = (v: unknown) => {
    if (v === null || v === undefined || v === '') return null
    const d = new Date(String(v))
    return Number.isNaN(d.getTime()) ? undefined : d
  }
  const startsAt = date(body.startsAt)
  const expiresAt = date(body.expiresAt)
  if (startsAt === undefined || expiresAt === undefined) return { ok: false, error: 'Invalid date' }
  if (startsAt && expiresAt && expiresAt < startsAt) {
    return { ok: false, error: 'Expiry must be after the start date' }
  }
  let maxUses: number | null = null
  if (body.maxUses !== null && body.maxUses !== undefined && body.maxUses !== '') {
    maxUses = Number(body.maxUses)
    if (!Number.isInteger(maxUses) || maxUses < 1) {
      return { ok: false, error: 'Max uses must be a whole number of 1 or more' }
    }
  }
  const note = typeof body.note === 'string' && body.note.trim() ? body.note.trim() : null
  return {
    ok: true,
    data: {
      code,
      discountType,
      value,
      seminarIds: strArr(body.seminarIds),
      ticketOptionIds: strArr(body.ticketOptionIds),
      startsAt,
      expiresAt,
      maxUses,
      active: body.active !== false,
      note,
    },
  }
}
