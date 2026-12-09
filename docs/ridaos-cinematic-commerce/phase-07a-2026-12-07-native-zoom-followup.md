# Phase 07A — native zoom and keyboard focus follow-up

## Checkpoint

- Branch: `feat/ridaos-cinematic-commerce-phase-01`.
- Source base: `b37184f` (`docs: record narrow reflow checkpoint`).
- Preview: `http://127.0.0.1:5188/` — compiled local `dist`; left running.
- Release candidate: **NOT READY**.
- Production, remote configuration, payments, and external services: unchanged.

## Fix

At native Chrome 200% zoom, the focused “Saltar al contenido” link was partially obscured by the fixed header. The skip link used `z-index: 10` while the header used `z-index: 120`. Added the semantic `--z-skip-link: 121` layer and applied it to the skip link.

## Verification

- Native Chrome zoom: Home, DTI, vans, PPF, and Contact were visually inspected at 200%; the layouts remained readable without horizontal overflow in the visible view.
- On Home at 200%, Tab reveals the complete skip link above the fixed header with a visible focus outline. Enter preserves `#/` and moves focus to `main-content`.
- PPF’s conceptual “Zona frontal” selection updates the quote link to include `service=ppf&brief=Zona frontal`. The local form prefills this choice and explicitly reports `Simulación local · no enviado`; no email, WhatsApp message, order, or payment was sent.
- The pre-existing Chrome tabs initially showed an error fallback for lazy service pages because they held a bundle loaded before the latest build. A fresh tab and a reload loaded current PPF and wrapping pages successfully. The main review tabs were refreshed to the current compiled build.
- `npm test -- --test-reporter=dot`: 147/147 pass.
- `npm run lint`: pass.
- `npm run build` (TypeScript + Vite): pass.
- `git diff --check`: pass.

## Limits and remaining gates

Playwright, Axe, and Lighthouse are not installed in the project; this follow-up used manual Chrome observations and the existing local test suite. It is not a full WCAG 2.2 AA audit. Full contrast coverage, assistive-technology testing, and native 200% review of every route remain pending. Historical lab performance figures are not re-reported as fresh measurements for this CSS-only change.

The Stripe TEST dashboard and Brevo console were opened in Chrome for owner review. No credentials were exposed or entered, and no provider configuration was changed. The isolated DTI payment/upload/webhook replay remains unexecuted because this toolset does not expose an authorized Edge Function invocation capability and the required QA secret cannot be verified without reading or entering it.

The previously confirmed contact details, service prices, quote-only rules, DTI-only policy, and conceptual-asset disclosures are unchanged. Approved legal document versions, original/licensed visuals, and authentic review source/permissions remain external owner inputs. No push, merge, or deployment occurred.

## Continuation checkpoint — 2026-12-08

- The local preview session previously recorded on port 5188 had stopped responding. Vite's normal startup detected a stale project lock (PID 2228), while `--bypass-lock` still reported the port in use. A compiled `dist` preview is now running on `0.0.0.0:5188` with `--bypass-lock` (current tool session 89846).
- Browser navigation to `127.0.0.1:5188` timed out. A local Node `fetch` to the same URL returned `EACCES` at the socket boundary; therefore this environment cannot verify the served HTML or leave a verified render open. The browser check remains **BLOCKED**, not PASS. Do not remove the networking restriction or claim browser validation from the server start message.
- No application source changed in this continuation; the pending local change remains the semantic skip-link stacking token already verified with the 147-test/lint/build run above. Re-run checks if application code changes.
- No production, remote service, payment, or configuration was touched. Overall RC remains **NOT READY** pending the listed owner and QA gates.

## Continuation checkpoint — 2026-12-09

- Repository checkpoint: branch `feat/ridaos-cinematic-commerce-phase-01`, HEAD `847789cf4f4b3c3f5b54501c91f3c525d78fdba4`. The tracked working tree was clean before this documentation update; unrelated pre-existing untracked files were left untouched.
- The local Preview is not running: port 5188 has no listening socket. A process inventory through CIM was denied by the environment, so no broader process claim is made. Prior loopback connection attempts failed at the sandbox boundary; this checkpoint does not claim that `dist` is browser-served or that review tabs are open.
- Fresh read-only Supabase evidence continues to identify project `Ridaos DTI QA` (`uzldkpnenmfjfwqfkhre`) as `ACTIVE_HEALTHY`, with `dti_only_mode=true`, `published_product_codes=["dti-innuro"]`, and the DTI Edge Functions active. Privacy-preserving QA aggregates: 3 synthetic DTI orders, 0 non-DTI orders, 3 artwork versions, 3 PaymentIntent attempts, 4 Stripe events, 6 pending notifications and 0 sent notifications. One non-empty stored object matched a version; two other versions lacked a matching stored object. This is a read-only snapshot, not an end-to-end certification.
- Retrieved the deployed `dti-payment-intent` source and checked its control flow: it rejects a `STRIPE_SECRET_KEY` not prefixed `sk_test_` before parsing the order request or creating the Supabase client. The available integration cannot reveal whether the deployed secret is configured, invoke the function, upload an artifact, or exercise webhook/retry/idempotency. No function invocation, write, payment, or secret read was performed; DTI E2E remains **BLOCKED / NOT CERTIFIED** pending a safe authorized invocation path and owner authorization for a synthetic record plus cleanup.
- Vercel read-only inspection found SSO protection enabled for generated deployments. The target branch has zero environment variables; the latest READY Preview belongs to a different DTI branch/SHA. No deployment for this candidate exists. To prepare it, the owner must explicitly authorize pushing this branch at the candidate SHA and a branch-scoped Preview build with the already-existing DTI QA URL/anon key and Stripe TEST publishable key, retaining SSO and avoiding Production alias/promotion. No push, build, env change, or deployment was made.
- Quote submissions remain local drafts and explicitly report not sent. Enabling a real destination still requires approved privacy/legal text, Brevo/DPA/sender approvals, secure credentials and an approved shared rate limiter; no personal data was sent. The existing [visual production sheet](phase-07a-owner-asset-sheet.md) remains the handoff for P0/P1 assets, including all 16 van size/coverage compositions. Legal source/version, licensed originals and authentic Google review URL/permission remain absent; no substitutes were invented.
- No source changed, so the prior 147/147 unit result, lint, typecheck and build are referenced only as the last source-verification checkpoint. `git diff --check` will be run for this documentation-only continuation. Production, DNS, remote configuration, payment, push, merge and deployment remain unchanged.
- Owner actions are consolidated in the goal closeout: authorize the isolated DTI TEST/QA run and cleanup; authorize candidate Preview push/build with scoped QA vars; supply approved legal versions and quote/privacy/email/rate-limit approvals; deliver licensed images/masks; provide Google Business Profile source and review publication permission. Previously confirmed contact and commercial details are not requested again.
- Release Candidate remains **NOT READY**. Preview, candidate deployment, live quote delivery, complete native zoom/a11y verification and DTI transaction certification remain unverified or gated.
- A no-write POST preflight using the QA project’s public anon key and an invalid empty order body was attempted from the Node runtime; it returned `fetch failed` before an HTTP response. No request result can certify the deployed TEST secret, and the payload/code path is guarded before order lookup or payment creation. No order, upload, PaymentIntent or webhook was created.
- `open_in_codex` queued the Stripe TEST, Supabase QA, Brevo and Vercel project URLs for this thread. The tool returned `queued`, not visible-open confirmation. Their exact links are Stripe TEST (`https://dashboard.stripe.com/test/home`), Supabase QA (`https://supabase.com/dashboard/project/uzldkpnenmfjfwqfkhre`), Brevo (`https://app.brevo.com/`) and Vercel (`https://vercel.com/projectmanagmentnotion-costacleans-projects/ridaos`).
- The new documentation-only candidate is local commit `86454a3`; any eventual Preview authorization must name the final SHA after this note, use only branch-scoped QA variables, retain SSO, and avoid Production alias/promotion.
