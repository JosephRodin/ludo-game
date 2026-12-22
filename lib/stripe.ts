// Stripe Checkout integration. The customer pays on Stripe's hosted page; the
// result is written into the Registration payment fields (paymentStatus,
// paymentDate, paymentAmount, paymentMethod) by the webhook and the success page.

import Stripe from 'stripe'
import prisma from '@/lib/prisma'
import { syncRedemptionWithPaymentStatus } from '@/lib/coupons'

let client: Stripe | null = null

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  if (!client) client = new Stripe(key)
  return client
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://josephrodin.com').replace(/\/$/, '')
}

export async function createCheckoutSession(opts: {
  registrationId: string
  amount: number // dollars, final price after discount
  email: string
  title: string
  ticketName: string
  quantity: number
  slug: string
}) {
  const cents = Math.round(opts.amount * 100)
  // Stripe's minimum charge is $0.50. A fully discounted (free) registration
  // is handled by the caller before this is reached.
  return getStripe().checkout.sessions.create({
    mode: 'payment',
    customer_email: opts.email,
    client_reference_id: opts.registrationId,
    metadata: { registrationId: opts.registrationId },
    payment_intent_data: { metadata: { registrationId: opts.registrationId } },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: cents,
          product_data: {
            name: opts.title,
            description: `${opts.ticketName} × ${opts.quantity}`,
          },
        },
      },
    ],
    success_url: `${siteUrl()}/workshops/${opts.slug}/register/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/workshops/${opts.slug}/register`,
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
  })
}

// Idempotent: safe to call from both the webhook and the success page.
export async function markPaidFromSession(sessionId: string) {
  const stripe = getStripe()
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['payment_intent.payment_method'],
  })
  const registrationId = session.metadata?.registrationId
  if (!registrationId) return null
  if (session.payment_status !== 'paid') return { registrationId, paid: false }

  const pi = session.payment_intent as Stripe.PaymentIntent | null
  const pm = pi && typeof pi !== 'string' ? (pi.payment_method as Stripe.PaymentMethod | null) : null
  let method = 'Stripe'
  if (pm && typeof pm !== 'string') {
    method = pm.type === 'card' && pm.card ? `${pm.card.brand} card` : pm.type
  }

  await prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findUnique({ where: { id: registrationId } })
    if (!reg || reg.paymentStatus === 'paid') return
    // The coupon is released when a registration is marked failed (e.g. a late
    // expiry), so take it again if payment did go through.
    const sync = await syncRedemptionWithPaymentStatus(tx, registrationId, 'paid')
    if (!sync.ok) {
      console.error('Coupon re-claim failed for paid registration', registrationId, sync.message)
    }
    await tx.registration.update({
      where: { id: registrationId },
      data: {
        paymentStatus: 'paid',
        paymentDate: new Date(),
        paymentAmount: (session.amount_total ?? 0) / 100,
        paymentMethod: method,
        stripeSessionId: session.id,
        stripePaymentIntentId: typeof pi === 'string' ? pi : pi?.id ?? null,
      },
    })
  })
  return { registrationId, paid: true }
}

// A registration fully covered by a coupon never goes to Stripe.
export async function markFreeAsPaid(registrationId: string) {
  await prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findUnique({ where: { id: registrationId } })
    if (!reg || reg.paymentStatus === 'paid') return
    await syncRedemptionWithPaymentStatus(tx, registrationId, 'paid')
    await tx.registration.update({
      where: { id: registrationId },
      data: { paymentStatus: 'paid', paymentDate: new Date(), paymentAmount: 0, paymentMethod: 'Free (coupon)' },
    })
  })
}

export async function markUnpaidAsFailed(registrationId: string) {
  await prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findUnique({ where: { id: registrationId } })
    // Only an unpaid registration can fail; never overwrite a paid one.
    if (!reg || reg.paymentStatus !== 'unpaid') return
    await syncRedemptionWithPaymentStatus(tx, registrationId, 'failed')
    await tx.registration.update({
      where: { id: registrationId },
      data: { paymentStatus: 'failed', paymentDate: new Date() },
    })
  })
}

export async function markRefunded(paymentIntentId: string) {
  await prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findFirst({ where: { stripePaymentIntentId: paymentIntentId } })
    if (!reg || reg.paymentStatus === 'refunded') return
    await syncRedemptionWithPaymentStatus(tx, reg.id, 'refunded')
    await tx.registration.update({
      where: { id: reg.id },
      data: { paymentStatus: 'refunded', paymentDate: new Date() },
    })
  })
}
