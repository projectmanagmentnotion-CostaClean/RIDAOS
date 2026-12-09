# Phase 08 — cinematic experience checkpoint

**Date:** 2026-12-09
**Base:** `80750b868f15fd4ac8291d539d7cc33e69cb171b` on `feat/ridaos-cinematic-commerce-phase-01`; visual commits `e1203a8` and `d0ca226`.
**Scope:** visual integration and verification of new changes only. DTI-only, the official domain, and Production remain unchanged.

## Implemented

- Replaced the Home hero still with an original, clearly labeled conceptual image. Integrated a conceptual DTI image into the actual Innuro hero (with price/configurator copy preserved). Added provisional concept photography to the Home service cards, stickers, vehicle and textile product heroes, wrapping, PPF, commercial signage, storefront and neon studies. All concepts are explicitly distinguished from Ridaos customer work; source files remain easy to replace with authorized originals.
- Improved the responsive service hero composition at intermediate widths (761–1080 px), adding visible hover/focus transitions to existing choices and preserving reduced-motion behavior.
- The van configurator still has exactly 16 size/coverage choices. Its conceptual van now changes proportions for S/M/L/XL and highlights the selected coverage; copy explicitly says this is not a technical coverage specification. Quote/WhatsApp selection and hash persistence remain intact.
- Preserved the van SVG across size/coverage changes so the existing CSS size and coverage transitions run instead of replaying the illustration's entrance animation on every selection.
- Corrected the checkout step rail's duplicate completion label.
- Preserved the GBP profile link; no review snippets or ratings are copied into the site.
- Existing quote API remains fail-closed and the web form remains a local draft. No Brevo key, real message, or new paid service was configured.

## Verification

- `npm test`: 147/147 pass.
- `npm run lint`: pass.
- `npm run build` (TypeScript + Vite): pass. Output records the main JS bundle at 276.04 kB / 83.81 kB gzip, the product experience bundle at 110.59 kB / 27.52 kB gzip, and CSS at 141.89 kB / 27.35 kB gzip. These are local build measurements, not field performance or Lighthouse results.
- `git diff --check`: pass.
- Focused post-change checks: `node --test tests/vehicleConfigurator.test.mjs tests/cinematicMotionStateRegression.test.mjs` (8/8), `npx eslint src/features/vehicle-configurator/VehicleConfigurator.tsx`, and `npm run build` (TypeScript + Vite): pass.
- The concept assets are JPGs between 101–253 kB, dimensions 1448×1086 to 1752×897. They remain provisional; no final-original image budget is claimed.
- The protected branch Preview for `d0ca226` was browser-checked on Home, DTI, vans, PPF, neon, stickers, wrapping and Contact. Expected titles, concept disclosures and relevant image assets rendered; no browser console errors were observed. The browser's viewport control was inconsistent, so this is not a full controlled-width sweep or an Axe/Lighthouse run.
- All 16 van size/coverage radio choices were selected in the rendered Preview. Each selection updated size, coverage summary and quote URL; no console errors were observed. The exact configured matrix is 4 sizes × 4 coverages.
- Rendered route checks observed no horizontal overflow at the available browser widths (304, 375 and 1265 CSS px). This scoped check does not replace the earlier full 22-family capture record or claim fresh full-page captures for every route.
- After commit `75aabec23a54617202145dd7188e4723202b8cfb`, the stable branch alias was checked in Vercel: deployment `dpl_8wt3CnW86yf3hTRoq49aixRTESqH` is `READY`, sourced from this branch/commit, and has `ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app` assigned. Project metadata reports SSO protection enabled for all non-custom domains and `live=false`; no production target is active.
- At the prior checkpoint, Supabase QA (`uzldkpnenmfjfwqfkhre`) was healthy, the historical CORS secret could not be reconstructed from its digest, and the stable-origin preflight returned HTTP 403. The original secret was preserved. The later owner-authorized append-only resolution is recorded below.
- At that prior checkpoint, the safe non-overwrite alternative had not yet been applied. The owner then authorized a separate QA append secret and six-function deployment; the resulting origin and preflight evidence is recorded below.
- The prior Preview deployment `dpl_FqNreAxbu4sZH56KtgRrPEMoi2Sc` from `79932cb` was READY. The current stable alias now points to `dpl_8wt3CnW86yf3hTRoq49aixRTESqH` from `75aabec`, also READY and SSO protected.

## Integration gates

| Area | State | Remaining input or evidence |
|---|---|---|
| Private Preview | Commit `75aabec` Preview is READY and the stable branch alias resolves to it. Vercel metadata reports SSO enabled for non-custom domains; Production has no active target. | None for Preview access. The protected alias remains separate from custom/production domains. |
| DTI QA | QA project is healthy. The owner-authorized `DTI_ALLOWED_ORIGIN_APPEND` secret was added without changing `DTI_ALLOWED_ORIGIN_EXTRA`. Browser preflights returned 200 with the exact stable Preview origin for all six browser-facing DTI endpoints. After explicit owner approval, `dti-staff-operations` v24 adds a separate synthetic guest-order cleanup path; it requires the QA project, allowlisted Preview origin, order guest token hash, canonical `dti-qa-e2e-`/`@example.invalid` markers, Stripe secret prefix `sk_test_`, and a Stripe API read confirming every PaymentIntent has `livemode=false` and `status=canceled`. It supports both DTI-only orders and orders with approved adaptation, removes only that order's artwork, payment attempts, and cascading order rows, and preserves Stripe webhook event rows. Reconciliation references cause cleanup to stop. Seven focused cleanup tests pass. | No canonical synthetic orders exist. The protected Preview currently fails to load the checkout chunk (`Checkout-CeK6iGdM.js`); no order, upload, PaymentIntent, webhook, or email mutation was run. After pushing the local fix commit, verify a fresh Preview bundle, complete E2E, cancel the TEST PaymentIntent, and invoke the scoped cleanup. |
| Brevo / quote | Existing API (`api/quote-submissions.mjs`) remains fail-closed and the website keeps local drafts. The Free account shows 300/300 daily sends available; no send was made. Existing RIDAOS PRINT sender `pedidos@tx.ridaosprint.com` is verified, and `tx.ridaosprint.com` is authenticated with DMARC configured. | No DNS/sender setup is currently needed for that sender. Remaining: approve privacy/DPA and retention, create a Brevo API key and store it only in Vercel Preview environment variables (the API runs as a Vercel function, never put the key in chat), and approve the shared rate-limit store. Keep sends disabled until each gate is verified. Free-plan limits/branding are documented at [Brevo plan features](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans) and [Free plan limits](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan). |
| Legal | No approved legal source was found in the repository/Drive searches; internal draft dated 2026-12-09 exists at `legal-review-draft-2026-12-09.md`. It is not published. | Legal identity/NIF/domicile/registration; privacy purposes/bases/contact/retention/processors and cookie inventory; approved sales, delivery, cancellation, claims and product-specific terms; legal review/approval. |
| Reviews | Verified public GBP link remains on Contact; no review content has been scraped or invented. | Google Place Details exposes up to five reviews with attribution; proper Places API integration requires its billing-enabled SKU and EEA-compatible display. No API key/billing configuration is authorized yet; keep the profile link until owner approves that cost and implementation. See [Place Details](https://developers.google.com/maps/documentation/places/web-service/place-details), [policies](https://developers.google.com/maps/documentation/places/web-service/policies), and [pricing](https://developers.google.com/maps/billing-and-pricing/pricing). |
| Real photography | Concept imagery is integrated with disclosure. | Owner supplies authorized original photos before final asset replacement. The 16 van variants remain a shared provisional vector illustration with selected-state treatment, not 16 real vehicle photographs. |

## Owner action list

1. No additional authorization is required for the scoped QA cleanup; it is implemented and deployed. E2E awaits the fresh stable Preview bundle. If Stripe cannot cancel the synthetic TEST PaymentIntent automatically, owner action will be limited to canceling that intent in the Test dashboard before cleanup.
2. Provide the legal facts and approved/reviewed texts summarized in the legal row before publication or live quote intake.
3. If enabling quote email later: approve the privacy/DPA/retention terms and rate-limit store, then create the API key and place it directly in Vercel Preview environment variables. The existing RIDAOS sender/domain is already verified; keep sending off until the configuration is reviewed.
4. Provide authorized original photos for the prioritized concepts and 16 van compositions. If reviews should render in-site, approve a billing-enabled Google Places integration and its EEA-compatible UX; otherwise the verified profile link remains.

## Release status

`RC_STATUS=NOT_READY`. CORS and the Stripe TEST key guard are verified, but the synthetic upload/PaymentIntent/webhook E2E is held by the cleanup gate, with legal approval, quote-email privacy gates and authorized final photography also outstanding. The current branch Preview remains SSO-protected. Production, domains, DNS, real payments and email were not changed.

## Owner-approved QA cleanup continuation — 2026-12-09

- The owner explicitly approved extending cleanup for one canonical synthetic guest order after checking its UUID, QA project, synthetic idempotency/email, and all Stripe TEST PaymentIntents as canceled with `livemode=false`.
- Added `validateDtiQaGuestOrderCleanup` and an independent `cleanup_qa_synthetic_guest_order` action. It is origin-gated to configured QA Preview origins, validates the guest token by SHA-256 without logging it, requires `STRIPE_SECRET_KEY` to start `sk_test_`, retrieves each PI read-only from Stripe, and refuses live/non-canceled/unmatched attempts. A referenced notification reconciliation blocks deletion. Related QA order/payment/artwork rows and scoped private artwork objects are removed; `dti_stripe_events` is intentionally preserved.
- Deployed only QA `dti-staff-operations` v24, preserving its existing `verify_jwt=false` and all other remote function files; no Production deploy or other secret change occurred. QA query still reports zero canonical synthetic orders.
- Added guest cleanup guard coverage: `node --test tests/dtiQaCleanup.test.mjs` 7/7 pass. Full local verification after code change: `npm test` 149/149, ESLint, TypeScript/Vite build and `git diff --check` pass. Build emits `Checkout-BjbaJeC-.js` (34.57 kB / 10.24 kB gzip).
- Browser review of the currently assigned protected Preview found a failed dynamic import for `Checkout-CeK6iGdM.js`. The source route and policy are present; the build artifact uses a different chunk fingerprint. No checkout submission was made. A fresh branch Preview deployment is needed before E2E can proceed.
- The synthetic 1×1 PNG selected in the Preview remained a browser-local cart item; no file upload or database write occurred. No PaymentIntent, webhook, real payment, email or Production change occurred.
- Digital Development Framework 1.1.0 remains adopted. `scripts/lesson.py` is absent, so this evidence is recorded in the existing checkpoint/retrospective format. This is a RIDAOS-specific deployment artifact mismatch; no transferable framework change is proposed.
