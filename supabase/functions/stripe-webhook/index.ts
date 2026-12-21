import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0'
import { verifyStripeWebhookSignature } from '../_shared/dtiCommerce.mjs'
import { isStripeEventForMode, isStripeIntentForMode, normalizeStripeMode, resolveStripeWebhookSecret, stripeEventIdForMode } from '../_shared/stripeMode.mjs'

Deno.serve(async (request) => {
  if (request.method !== 'POST') return new Response('method_not_allowed', { status: 405 })
  try {
    const url = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    let mode: 'test' | 'live'
    let secret: string
    try {
      mode = normalizeStripeMode(Deno.env.get('DTI_STRIPE_MODE'))
      secret = resolveStripeWebhookSecret(mode, {
        DTI_STRIPE_LIVE_ENABLED: Deno.env.get('DTI_STRIPE_LIVE_ENABLED'),
        STRIPE_WEBHOOK_SECRET_TEST: Deno.env.get('STRIPE_WEBHOOK_SECRET_TEST'),
        STRIPE_WEBHOOK_SECRET: Deno.env.get('STRIPE_WEBHOOK_SECRET'),
        STRIPE_WEBHOOK_SECRET_LIVE: Deno.env.get('STRIPE_WEBHOOK_SECRET_LIVE'),
      })
    } catch (error) {
      const code = error instanceof Error ? error.message : 'stripe_configuration_invalid'
      return new Response(code, { status: 503 })
    }
    if (!url || !serviceKey) return new Response('service_unavailable', { status: 503 })
    const rawBody = await request.text()
    const signature = request.headers.get('stripe-signature') ?? ''
    if (!await verifyStripeWebhookSignature(rawBody, signature, secret)) return new Response('invalid_signature', { status: 400 })
    const event = JSON.parse(rawBody)
    if (!isStripeEventForMode(event, mode)) return new Response('stripe_event_mode_mismatch', { status: 400 })
    const supported = new Set(['payment_intent.succeeded', 'payment_intent.payment_failed', 'payment_intent.canceled', 'payment_intent.processing', 'payment_intent.requires_action'])
    if (!supported.has(event.type)) return new Response('ignored', { status: 200 })
    const intent = event.data?.object
    if (!intent?.metadata?.order_id) return new Response('ignored', { status: 200 })
    const settledAmount = event.type === 'payment_intent.succeeded' ? intent?.amount_received : intent?.amount
    const orderId = intent.metadata.order_id
    if (!isStripeIntentForMode(intent, mode) || (intent.metadata?.stripe_mode !== undefined && intent.metadata.stripe_mode !== mode) || (mode === 'live' && intent.metadata?.stripe_mode !== 'live') || typeof event.id !== 'string' || !intent?.id || !/^[0-9a-f-]{36}$/i.test(orderId) || !Number.isSafeInteger(intent.amount) || !Number.isSafeInteger(settledAmount) || intent.currency !== 'eur') return new Response('invalid_event', { status: 400 })
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
    const { data, error } = await admin.rpc('dti_process_stripe_payment_event', {
      p_event_id: stripeEventIdForMode(event.id, mode),
      p_event_type: event.type,
      p_payment_intent_id: intent.id,
      p_order_id: orderId,
      p_amount_cents: settledAmount,
      p_currency_code: intent.currency,
    })
    if (error) {
      console.error('stripe-webhook processing failed', error.message)
      return new Response('retry', { status: 500 })
    }
    if (data === false) return new Response('retry', { status: 500 })
    return new Response('ok', { status: 200 })
  } catch (error) {
    console.error('stripe-webhook failure', error instanceof Error ? error.message : 'unknown')
    return new Response('retry', { status: 500 })
  }
})
