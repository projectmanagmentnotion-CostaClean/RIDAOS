# Phase 08 retrospective — 2026-12-09

## Context

Integrated provisional cinematic imagery and refinements into RIDAOS storefront routes while preserving the approved design system, DTI-only publication policy, and existing quote/checkout architecture.

## What happened

The first TypeScript build after adding optional imagery to a heterogeneous literal array failed because entries without images did not have the property in their inferred union type. Giving the collection one explicit shared item type with an optional `image` field restored the intended model. A visual-note edit also initially violated an existing content regression assertion; retaining its approved disclosure wording fixed the mismatch.

## Evidence and outcome

- Final `npm test`: 147/147 pass.
- Final lint, TypeScript/Vite build, and `git diff --check`: pass.
- The targeted van transition correction passed 8/8 vehicle/motion tests, file-scoped ESLint, TypeScript/Vite build and `git diff --check`. Removing the keyed SVG remount activates its existing CSS size/coverage transitions without changing selection or quote behavior.
- The protected Vercel branch Preview at `d0ca226` was browser-checked on eight changed routes; all 16 van options updated their quote state correctly, relevant concept imagery/disclosures rendered, and no console errors were observed. The browser viewport override was inconsistent, so this is scoped rendered evidence, not a complete responsive/accessibility audit.
- Supabase QA's dashboard exposed the SHA-256 digest (not the secret value). No candidate list made from documented historical origins matched it; the secret was left unchanged. Read-only `OPTIONS` from the stable Preview origin returned 403 without `Access-Control-Allow-Origin`, so no remote write/payment was attempted and DTI E2E remains owner-gated.
- The Brevo Free dashboard showed 300 of 300 daily sends available; the RIDAOS sender/domain are already verified/authenticated. No API key was created, no email sent, and no DNS change made.
- After the earlier metadata-access failure, the authenticated Vercel connector became available. It verified deployment `dpl_FqNreAxbu4sZH56KtgRrPEMoi2Sc` (`READY`, source `79932cb4609e1755e7eac362feedcdaf4fc0937e`) and confirmed that the stable branch alias points to it. Project metadata reports SSO enabled for non-custom domains; an authenticated HTTP fetch returned 200. No protection or production settings were changed.
- No transferable framework lesson was identified; this was a project-specific typing/content-contract correction.

## Follow-up

Keep the branch Preview SSO-protected. Complete legal, email privacy/sender, and original-photo approvals before publication. Keep the framework at the project's adopted 1.1.0; no master framework changes are proposed.

## QA CORS continuation — 2026-12-09

- The old CORS secret digest could not be reconstructed from checkpoint history, so it was preserved. After explicit owner approval, a separate `DTI_ALLOWED_ORIGIN_APPEND` secret was added in Supabase QA with only the stable branch Preview origin.
- Deployed only the six browser-facing DTI QA functions, preserving each source returned by Supabase and keeping `verify_jwt=false`: dti-orders v17, dti-artwork v15, dti-accept-artwork v15, dti-payment-intent v15, dti-adaptation-quotes v15, and dti-staff-operations v22. Stripe webhook and notification worker were not redeployed.
- Chromium issued real preflight requests from the stable Preview for all six functions. Each returned HTTP 200, the exact stable origin, and the function's expected method/header allow-list. A `{}` dti-orders guard probe returned 400 before insertion. A nonexistent UUID sent to dti-payment-intent returned 404 rather than `test_payment_unavailable`, proving the server-side `sk_test_` check passed before database lookup; no PaymentIntent was created.
- A read-only QA query found zero canonical synthetic owners/orders. The existing artwork-cleanup path requires an authenticated synthetic owner and forbids any payment attempt, so the new guest-order + PaymentIntent flow cannot yet be safely cleaned. No order, upload, PaymentIntent, webhook, or email mutation was run.
- Vercel confirmed commit `75aabec` is READY at the stable protected Preview alias; project SSO remains enabled for all non-custom domains and Production has no active target. Supabase QA's existing origin secret remains unchanged. No Production or domain/DNS change occurred.
- No transferable framework lesson was identified; the blocker is specific to the current QA cleanup contract. The next step is owner approval of a narrowly scoped cleanup mechanism before running the remote synthetic flow.
- The project instruction's `scripts/lesson.py` generator is absent, so this continuation used the local retrospective structure from `framework/FEEDBACK.md`; no framework-master change is proposed.

## QA cleanup and Preview route diagnosis — 2026-12-09

- After explicit owner approval, added and deployed only a bounded guest-order cleanup action to Supabase QA `dti-staff-operations` v24. The action verifies the Preview origin, QA project, guest token hash, canonical synthetic order identifiers, TEST-only Stripe key, and each PaymentIntent's canceled/non-live state. It supports DTI-only and adaptation orders, preserves Stripe webhook event history, and rejects orders with notification reconciliation references.
- The validation helper's focused suite passes 7/7; complete suite now passes 149/149. Lint, TypeScript/Vite build and whitespace checks pass.
- The browser could add a synthetic image to the DTI cart, but following its checkout link hit the Not Found view because the expected dynamically imported `Checkout-CeK6iGdM.js` failed to load from the current protected Preview alias. Source routing and policy include `#/checkout`; local build emits `Checkout-BjbaJeC-.js`. No order or file upload reached QA, so payment, webhook and cleanup runtime behavior remain unverified.
- Keep `RC_STATUS=NOT_READY` until a newly built protected Preview loads checkout and the isolated end-to-end passes. This failure is a deployment asset mismatch, not evidence to loosen DTI-only or publication gates. Production remains unchanged.
- Framework stays at 1.1.0. Generator `scripts/lesson.py` is unavailable; this retrospective follows `framework/FEEDBACK.md`. No reusable framework change is proposed.
