# Phase 08 — cinematic experience checkpoint

**Date:** 2026-12-09
**Base:** `d29152963cf053b82c492e5a556d12b4649c5220` on `feat/ridaos-cinematic-commerce-phase-01`; visual commits `e1203a8` and `d0ca226`.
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
- After commit `79932cb4609e1755e7eac362feedcdaf4fc0937e`, the stable branch alias was checked in Vercel: deployment `dpl_FqNreAxbu4sZH56KtgRrPEMoi2Sc` is `READY`, sourced from this branch/commit, and has `ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app` assigned. Project metadata reports SSO protection enabled for all non-custom domains. Vercel's authenticated fetch returned HTTP 200 for the stable alias; the browser rendered Home and DTI mobile views and the van page. No deployment protection setting was changed.
- Supabase project `Ridaos DTI QA` (`uzldkpnenmfjfwqfkhre`) remains `ACTIVE_HEALTHY`. In its dashboard, the current digest and 6 Dec update date were observed without revealing the secret value. Historical docs list two original QA origins under `DTI_ALLOWED_ORIGIN`; deployed `dti-orders` v15 reads the separate `DTI_ALLOWED_ORIGIN_EXTRA` and merges it through the exact-origin helper. Comparing 4,191 single-origin and up-to-three-origin candidates assembled from 11 documented historical origins did not match the visible digest. The old value is therefore not reconstructed and was not replaced. A read-only `OPTIONS` request from the stable branch alias returned HTTP 403 with no `Access-Control-Allow-Origin`. No synthetic order, upload, PaymentIntent, webhook or cleanup ran.
- Safe non-overwrite alternative, not applied: add a separate QA secret such as `DTI_ALLOWED_ORIGIN_APPEND` containing only the stable alias, and update QA DTI browser functions to merge it with the unchanged `DTI_ALLOWED_ORIGIN_EXTRA`. This requires owner authorization for the additional QA secret and QA-only function deployment. New browser tests use only the stable branch alias.
- Current protected branch Preview is `dpl_FqNreAxbu4sZH56KtgRrPEMoi2Sc` from `79932cb4609e1755e7eac362feedcdaf4fc0937e`, `READY`, with the stable alias above. Vercel metadata confirms SSO protection remains enabled; production/custom domains were not changed.

## Integration gates

| Area | State | Remaining input or evidence |
|---|---|---|
| Private Preview | Commit `79932cb` Preview is READY and the stable branch alias resolves to it. Vercel metadata reports SSO enabled for non-custom domains; authenticated HTTP GET returned 200. | None for Preview access. The protected alias remains separate from custom/production domains. |
| DTI QA | QA project is healthy. Read-only preflight for the stable alias returned 403; no remote writes or payments were attempted. | Do not replace the old secret; known historical candidates did not match its dashboard digest. Owner may authorize the separate append-only secret/function approach above or verify and append the current origin in Supabase QA while preserving all existing entries. Then rerun OPTIONS. A safe function invocation path is still needed for the synthetic E2E. |
| Brevo / quote | Existing API (`api/quote-submissions.mjs`) remains fail-closed and the website keeps local drafts. The Free account shows 300/300 daily sends available; no send was made. Existing RIDAOS PRINT sender `pedidos@tx.ridaosprint.com` is verified, and `tx.ridaosprint.com` is authenticated with DMARC configured. | No DNS/sender setup is currently needed for that sender. Remaining: approve privacy/DPA and retention, create a Brevo API key and store it only in Vercel Preview environment variables (the API runs as a Vercel function, never put the key in chat), and approve the shared rate-limit store. Keep sends disabled until each gate is verified. Free-plan limits/branding are documented at [Brevo plan features](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans) and [Free plan limits](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan). |
| Legal | No approved legal source was found in the repository/Drive searches; internal draft dated 2026-12-09 exists at `legal-review-draft-2026-12-09.md`. It is not published. | Legal identity/NIF/domicile/registration; privacy purposes/bases/contact/retention/processors and cookie inventory; approved sales, delivery, cancellation, claims and product-specific terms; legal review/approval. |
| Reviews | Verified public GBP link remains on Contact; no review content has been scraped or invented. | Google Place Details exposes up to five reviews with attribution; proper Places API integration requires its billing-enabled SKU and EEA-compatible display. No API key/billing configuration is authorized yet; keep the profile link until owner approves that cost and implementation. See [Place Details](https://developers.google.com/maps/documentation/places/web-service/place-details), [policies](https://developers.google.com/maps/documentation/places/web-service/policies), and [pricing](https://developers.google.com/maps/billing-and-pricing/pricing). |
| Real photography | Concept imagery is integrated with disclosure. | Owner supplies authorized original photos before final asset replacement. The 16 van variants remain a shared provisional vector illustration with selected-state treatment, not 16 real vehicle photographs. |

## Owner action list

1. Authorize the append-only QA secret/function alternative above, or independently verify the old value in Supabase's trusted secret workflow and append the stable alias without disclosing the value. Do not overwrite an unverified list or send it in chat.
2. Provide the legal facts and approved/reviewed texts summarized in the legal row before publication or live quote intake.
3. If enabling quote email later: approve the privacy/DPA/retention terms and rate-limit store, then create the API key and place it directly in Vercel Preview environment variables. The existing RIDAOS sender/domain is already verified; keep sending off until the configuration is reviewed.
4. Provide authorized original photos for the prioritized concepts and 16 van compositions. If reviews should render in-site, approve a billing-enabled Google Places integration and its EEA-compatible UX; otherwise the verified profile link remains.

## Release status

`RC_STATUS=NOT_READY`. Tests/build and scoped Preview rendering pass, but CORS verification/DTI synthetic E2E, legal approval, quote-email gates and authorized final photography remain outstanding. Vercel confirms the current branch Preview and SSO protection. No production, domain, DNS, live payment or real email action was performed.
