import { NextRequest, NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { getStripe, markPaidFromSession, markRefunded, markUnpaidAsFailed } from '@/lib/stripe'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = req.headers.get('stripe-signature')
  if (!secret || !signature) {
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 400 })
  }

  // Signature verification needs the exact raw body.
  const raw = await req.text()
  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(raw, signature, secret)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await markPaidFromSession((event.data.object as Stripe.Checkout.Session).id)
        break
      case 'checkout.session.expired':
      case 'checkout.session.async_payment_failed': {
        const id = (event.data.object as Stripe.Checkout.Session).metadata?.registrationId
        if (id) await markUnpaidAsFailed(id)
        break
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge
        if (charge.refunded && typeof charge.payment_intent === 'string') {
          await markRefunded(charge.payment_intent)
        }
        break
      }
    }
  } catch (err) {
    console.error('Stripe webhook handler failed', event.type, err)
    // A 500 makes Stripe retry the event.
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
