# Phase 08 — cinematic experience checkpoint

**Date:** 2026-12-09
**Base:** `d29152963cf053b82c492e5a556d12b4649c5220` on `feat/ridaos-cinematic-commerce-phase-01`
**Scope:** visual integration and verification of new changes only. DTI-only, the official domain, and Production remain unchanged.

## Implemented

- Replaced the Home hero still with an original, clearly labeled conceptual image. Integrated a conceptual DTI image into the actual Innuro hero (with price/configurator copy preserved). Added provisional concept photography to the Home service cards, stickers, vehicle and textile product heroes, wrapping, PPF, commercial signage, storefront and neon studies. All concepts are explicitly distinguished from Ridaos customer work; source files remain easy to replace with authorized originals.
- Improved the responsive service hero composition at intermediate widths (761–1080 px), adding visible hover/focus transitions to existing choices and preserving reduced-motion behavior.
- The van configurator still has exactly 16 size/coverage choices. Its conceptual van now changes proportions for S/M/L/XL and highlights the selected coverage; copy explicitly says this is not a technical coverage specification. Quote/WhatsApp selection and hash persistence remain intact.
- Corrected the checkout step rail's duplicate completion label.
- Preserved the GBP profile link; no review snippets or ratings are copied into the site.
- Existing quote API remains fail-closed and the web form remains a local draft. No Brevo key, real message, or new paid service was configured.

## Verification

- `npm test`: 147/147 pass.
- `npm run lint`: pass.
- `npm run build` (TypeScript + Vite): pass. Output records the main JS bundle at 276.04 kB / 83.81 kB gzip, the product experience bundle at 110.59 kB / 27.52 kB gzip, and CSS at 141.89 kB / 27.35 kB gzip. These are local build measurements, not field performance or Lighthouse results.
- `git diff --check`: pass.
- The concept assets are JPGs between 101–253 kB, dimensions 1448×1086 to 1752×897. They remain provisional; no final-original image budget is claimed.
- Playwright is not installed in this checkout. `http://127.0.0.1:5188/` timed out in the browser, and PowerShell's local HTTP probe was denied by the sandbox socket policy. No new rendered assertion is claimed until the next protected Preview is available.
- Supabase connector confirmed project `Ridaos DTI QA` (`uzldkpnenmfjfwqfkhre`) is `ACTIVE_HEALTHY`, with eight active DTI Edge Functions. It does not expose function invocation. The local CORS OPTIONS attempt failed at DNS resolution, so current allowlist effectiveness is **unverified**. No synthetic order, upload, PaymentIntent, webhook or cleanup ran.
- Earlier Preview `dpl_5bCCYaGiXbVKTuWUQDGzjfqmUdfS` is READY at commit `d291529`. Its protected branch alias is `ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app`; verify that alias and SSO protection on the new deployment before handoff.

## Integration gates

| Area | State | Remaining input or evidence |
|---|---|---|
| Private Preview | Previous deployment READY and SSO-protected; this commit still needs an authorized branch push and a new Preview verification. | Check new deployment SHA, `target=null`, SSO protection and current alias after push. |
| DTI QA | No remote writes/payments attempted; E2E is blocked. | Owner must append `https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app` to QA `DTI_ALLOWED_ORIGIN_EXTRA`, preserving existing entries. Then confirm; preflight must pass before any synthetic E2E. An invocation path is still required if Supabase tooling does not expose one. |
| Brevo / quote | Existing API (`api/quote-submissions.mjs`) is fail-closed; local draft stays intact. | Approved privacy text/version, sender authentication, DPA/subprocessor/transfer review, API key in QA secret manager, and approved shared rate-limit backend. Real sends remain disabled. Brevo Free currently advertises 300 sends/day and always adds its branding; its official documentation states Free costs $0 and transactional email is included ([plan/features](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans), [Free limits/branding](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan)). |
| Legal | No approved legal source was found in the repository/Drive searches; internal draft dated 2026-12-09 exists at `legal-review-draft-2026-12-09.md`. It is not published. | Legal identity/NIF/domicile/registration; privacy purposes/bases/contact/retention/processors and cookie inventory; approved sales, delivery, cancellation, claims and product-specific terms; legal review/approval. |
| Reviews | Verified public GBP link remains on Contact; no review content has been scraped or invented. | Review rendering requires a permitted, verifiable Google source/API integration and credentials; the site currently links users to the authentic profile. |
| Real photography | Concept imagery is integrated with disclosure. | Owner supplies authorized original photos before final asset replacement. The 16 van variants remain a shared provisional vector illustration with selected-state treatment, not 16 real vehicle photographs. |

## Owner action list

1. Add the exact stable branch Preview origin above to the existing QA CORS secret without removing any prior origin, then confirm completion.
2. Provide the legal facts and approved/reviewed texts summarized in the legal row before publication or live quote intake.
3. If enabling quote email later: verify sender, DPA/privacy, approved rate limiting, and save the API key only in the QA secret manager. Keep actual sends off until separately approved.
4. Provide authorized original photos for the prioritized concepts and 16 van compositions. Any Google review API configuration needs a permitted source/credential; otherwise keep the verified GBP link.

## Release status

`RC_STATUS=NOT_READY`. Current technical tests and build pass, but the new protected Preview, rendered QA, DTI synthetic E2E, legal approval, quote-email gates and authorized final photography remain outstanding. No production, domain, DNS, live payment or real email action was performed.
