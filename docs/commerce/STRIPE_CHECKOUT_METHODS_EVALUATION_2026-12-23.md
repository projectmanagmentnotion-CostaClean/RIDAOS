# Stripe checkout methods — evaluation for Ridaos Commerce V2

Review date: 2026-12-23. This is a technical evaluation of current official Stripe documentation and the local Ridaos implementation. No Stripe account settings or payment methods were changed.

## Recommendation

Keep the existing DTI PaymentIntent + Payment Element flow unchanged for the certified DTI path. For a future universal multi-product checkout, evaluate Checkout Sessions with Payment Element as the default Stripe-recommended integration, while separately evaluating Express Checkout Element as an optional fast-payment row. Keep the Payment Element available as the fallback for card entry and methods that are not supported or available in Express Checkout. Do not select or enable methods until their account eligibility, product scope, refund behavior, and mobile-browser behavior have been verified.

This avoids changing the isolated DTI test flow and does not presume that a universal server-side order contract is already implemented. Current Commerce V2 cart, account, and artwork persistence remain local/demo boundaries; a payment integration cannot safely become the source of order totals until server-side order creation and ownership are designed and approved.

## What exists locally

- `src/features/dtf/DtiStripePayment.tsx` loads Stripe.js and mounts the Payment Element with the existing DTI payment client secret.
- `supabase/functions/dti-payment-intent/index.ts` creates/reuses a PaymentIntent server-side, uses an idempotency key, fixes the currency to EUR, derives the amount from the stored DTI order and approved quote, and requires a Stripe test secret key. This is an existing DTI-specific flow; this evaluation does not change it.
- No Express Checkout Element is present in the inspected DTI component. No account-specific Stripe method availability was queried.

## Comparison

| Option | Strengths | Constraints for Ridaos | Decision |
| --- | --- | --- | --- |
| Payment Element | Broad set of eligible payment methods; can retain the existing card experience and render methods dynamically. Can be combined with Express Checkout. | The existing DTI version owns a PaymentIntent path. Universal checkout needs a server-side multi-product order/total contract first. | Retain for DTI. Evaluate Checkout Sessions + Payment Element for new universal checkout. |
| Express Checkout Element | Presents eligible fast methods such as Apple Pay and Google Pay, and can be placed above the Payment Element. | Actual methods depend on account activation, currency, device/browser and customer. Domain registration is required for relevant wallet methods in test and live modes. In-app browsers can have limited support. | Optional enhancement only after exact test-domain registration and device validation; keep fallback. |
| Bizum | Spanish EUR customers can use a locally familiar method; Stripe documents support in Payment Element and Checkout Sessions. | Stripe documents that Bizum is not supported in Express Checkout Element and that B2B is ineligible. Approval/account conditions apply. | Not a general fast-payment replacement; do not activate or assume Ridaos eligibility. |

Stripe recommends Checkout Sessions with Payment Element for most integrations. Stripe also documents PaymentIntents as a suitable route where the business needs to own tax, shipping, discounts, and payment logic end-to-end. Ridaos should make that choice at universal-checkout architecture time, after the server-owned order contract is ready.

## Safe implementation sequence

1. Keep the current DTI PaymentIntent and Payment Element implementation unchanged.
2. Complete the universal server-side order contract, including authoritative prices, shipping, tax, discounts, ownership, idempotency, and webhook reconciliation.
3. Decide whether Checkout Sessions + Payment Element best fits the universal contract; record the reason before implementation.
4. If fast methods are approved, add Express Checkout as an optional component that reports available methods through Stripe's readiness event, with a clear fallback to Payment Element.
5. Register and verify only the exact authorized QA domain in Stripe TEST, then validate Apple Pay on iPhone Safari and fallback behavior on desktop/mobile browsers. Do not infer Apple Pay availability from a browser screenshot or a registered domain alone.
6. Keep all remote effects in TEST until the owner separately approves commercial launch. Do not enable Bizum, PayPal, or live methods by inference from public documentation.

## Official documentation

- [Stripe Payment Element](https://docs.stripe.com/payments/payment-element) — integration guidance and combination with Express Checkout.
- [Stripe Express Checkout Element](https://docs.stripe.com/elements/express-checkout-element) — supported methods, readiness/availability, domain and browser considerations.
- [Stripe Bizum](https://docs.stripe.com/payments/bizum) — supported integrations and eligibility constraints.

## Limits

This evaluation does not establish which methods are enabled for a Ridaos Stripe account, whether Apple Pay is ready on a particular domain, or whether the account is approved for Bizum. It does not certify payment behavior. No calls were made to Stripe and no payment methods were activated.
