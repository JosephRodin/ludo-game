// Demo/mock payment data generator.
//
// No live payment processor is wired up yet, so this is what populates
// paymentStatus/paymentDate/paymentAmount/paymentMethod for now (used by the
// seed script and the payment-status admin action). When a real processor
// (Stripe, Square, etc.) is integrated, replace calls to this function with
// the processor's webhook/confirmation handler — it should write into these
// same four Registration fields, so no schema or dashboard changes are needed.

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded' | 'failed'

export interface MockPaymentDetails {
  paymentStatus: PaymentStatus
  paymentDate: Date | null
  paymentAmount: number | null
  paymentMethod: string | null
}

export const PAYMENT_METHODS = ['Credit Card', 'Debit Card', 'Bank Transfer', 'PayPal'] as const

export function randomPaymentMethod(): string {
  return PAYMENT_METHODS[Math.floor(Math.random() * PAYMENT_METHODS.length)]
}

// Builds a plausible payment record for a given outcome. `referenceDate` is
// the date the payment would have happened relative to (e.g. the
// registration's createdAt) — the mock payment is dated a few days after it.
export function mockPaymentDetails(
  totalAmount: number,
  referenceDate: Date,
  outcome: PaymentStatus
): MockPaymentDetails {
  const paymentDate = new Date(referenceDate)
  paymentDate.setDate(paymentDate.getDate() + 1 + Math.floor(Math.random() * 3))

  switch (outcome) {
    case 'unpaid':
      return { paymentStatus: 'unpaid', paymentDate: null, paymentAmount: null, paymentMethod: null }
    case 'failed':
      return {
        paymentStatus: 'failed',
        paymentDate,
        paymentAmount: null,
        paymentMethod: randomPaymentMethod(),
      }
    case 'refunded':
      return {
        paymentStatus: 'refunded',
        paymentDate,
        paymentAmount: totalAmount,
        paymentMethod: randomPaymentMethod(),
      }
    case 'paid':
    default:
      return {
        paymentStatus: 'paid',
        paymentDate,
        paymentAmount: totalAmount,
        paymentMethod: randomPaymentMethod(),
      }
  }
}
