# Phase 08 — cinematic experience checkpoint

**Date:** 2026-12-09
**Base:** `d29152963cf053b82c492e5a556d12b4649c5220` on `feat/ridaos-cinematic-commerce-phase-01`; visual commits `e1203a8` and `d0ca226`.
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
- The protected branch Preview for `d0ca226` was browser-checked on Home, DTI, vans, PPF, neon, stickers, wrapping and Contact. Expected titles, concept disclosures and relevant image assets rendered; no browser console errors were observed. The browser's viewport control was inconsistent, so this is not a full controlled-width sweep or an Axe/Lighthouse run.
- All 16 van size/coverage radio choices were selected in the rendered Preview. Each selection updated size, coverage summary and quote URL; no console errors were observed. The exact configured matrix is 4 sizes × 4 coverages.
- Rendered route checks observed no horizontal overflow at the available browser widths (304, 375 and 1265 CSS px). This scoped check does not replace the earlier full 22-family capture record or claim fresh full-page captures for every route.
- Supabase project `Ridaos DTI QA` (`uzldkpnenmfjfwqfkhre`) remains `ACTIVE_HEALTHY`; the connector confirms eight active DTI Edge Functions but exposes neither secret-value digest comparison nor function invocation. A real read-only `OPTIONS` request from the stable Preview origin to `dti-orders` returned HTTP 403 with no `Access-Control-Allow-Origin`. No synthetic order, upload, PaymentIntent, webhook or cleanup ran.
- The protected Preview deployment for commit `d0ca226` was reported READY as `dpl_Bo3YF5a5D2GectYhbDnFMqyzrfGT`, with the unique URL `https://ridaos-81vmzomow-projectmanagmentnotion-costacleans-projects.vercel.app/` and stable branch alias `https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/`. Prior metadata confirmed SSO protection. The Vercel connector currently returns 403 for project/deployment metadata, so current protection/alias metadata could not be refreshed in this continuation.

## Integration gates

| Area | State | Remaining input or evidence |
|---|---|---|
| Private Preview | `d0ca226` Preview was READY and rendered in the browser; branch alias is SSO-protected based on the last successful metadata check. | Reverify current deployment/protection after the next documentation-only push; current Vercel connector calls return 403. |
| DTI QA | QA project is healthy. Read-only preflight for the stable alias returned 403; no remote writes or payments were attempted. | Do not replace the secret until the previous `DTI_ALLOWED_ORIGIN_EXTRA` value is verified against its SHA-256 digest. The repository and available Supabase connector expose neither that value nor a comparison digest, so the prior value cannot safely be reconstructed here. Owner must provide a safe digest-check path or perform the verified append in Supabase QA and confirm; then rerun OPTIONS. An authorized function invocation path is also needed for the synthetic E2E if connector capability remains unavailable. |
| Brevo / quote | Existing API (`api/quote-submissions.mjs`) is fail-closed; local draft stays intact. | Approved privacy text/version, sender authentication, DPA/subprocessor/transfer review, API key in QA secret manager, and approved shared rate-limit backend. Real sends remain disabled. Brevo Free currently advertises 300 sends/day and always adds its branding; its official documentation states Free costs $0 and transactional email is included ([plan/features](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans), [Free limits/branding](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan)). |
| Legal | No approved legal source was found in the repository/Drive searches; internal draft dated 2026-12-09 exists at `legal-review-draft-2026-12-09.md`. It is not published. | Legal identity/NIF/domicile/registration; privacy purposes/bases/contact/retention/processors and cookie inventory; approved sales, delivery, cancellation, claims and product-specific terms; legal review/approval. |
| Reviews | Verified public GBP link remains on Contact; no review content has been scraped or invented. | Google Place Details exposes up to five reviews with attribution; proper Places API integration requires its billing-enabled SKU and EEA-compatible display. No API key/billing configuration is authorized yet; keep the profile link until owner approves that cost and implementation. See [Place Details](https://developers.google.com/maps/documentation/places/web-service/place-details), [policies](https://developers.google.com/maps/documentation/places/web-service/policies), and [pricing](https://developers.google.com/maps/billing-and-pricing/pricing). |
| Real photography | Concept imagery is integrated with disclosure. | Owner supplies authorized original photos before final asset replacement. The 16 van variants remain a shared provisional vector illustration with selected-state treatment, not 16 real vehicle photographs. |

## Owner action list

1. Provide a way to verify the existing QA CORS secret against its SHA-256 digest before changing it, or complete the append in Supabase QA while preserving all current origins and confirm. Do not send the secret value in chat.
2. Provide the legal facts and approved/reviewed texts summarized in the legal row before publication or live quote intake.
3. If enabling quote email later: verify sender, DPA/privacy, approved rate limiting, and save the API key only in the QA secret manager. Keep actual sends off until separately approved.
4. Provide authorized original photos for the prioritized concepts and 16 van compositions. If reviews should render in-site, approve a billing-enabled Google Places integration and its EEA-compatible UX; otherwise the verified profile link remains.

## Release status

`RC_STATUS=NOT_READY`. Tests/build and scoped Preview rendering pass, but CORS verification/DTI synthetic E2E, legal approval, quote-email gates and authorized final photography remain outstanding. Current Vercel metadata refresh is blocked by connector 403. No production, domain, DNS, live payment or real email action was performed.
