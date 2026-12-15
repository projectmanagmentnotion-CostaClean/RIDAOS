# Phase 09 — selector refinement retrospective (2026-12-09)

## Context
A 16-state vehicle selector had an honest conceptual SVG, but the partial coverage overlay occupied nearly the same area as semi-integral. The owner-supplied folder contained 40 customer screenshots that were references rather than cleared web assets.

## Problem and cause
The conceptual geometry made two adjacent coverage choices visually hard to distinguish. The source photos could not safely fill the gap: customer identity, phone/social details, QR marks or plate information could be visible, rights and consent were not verified, and the pairs used different views.

## Change and evidence
Kept the 4×4 interaction and quote handoff intact, reduced the partial overlay extent to create a clearer conceptual progression, and refined its selection transition while preserving the existing reduced-motion override. Added a unit assertion for four distinct ordered conceptual states. Tests: configurator + motion regression 10/10; lint, TypeScript/Vite build and diff check pass. No source image was altered.

## Applicability and risks
This is a low-risk, project-specific conceptual cue only. It must not be interpreted as a vehicle fit, area measurement or installation specification. Production imagery still needs approved, consistent models/views, masks, rights and redaction, with mobile crops.

## Transfer
No reusable framework lesson proposed: the change concerns one Ridaos-specific illustrative selector and no general DDF standard needs revision.

## Handoff accuracy follow-up — 2026-12-10

The original design brief still said the selector was unimplemented after the 4×4 conceptual selector shipped. Updated that existing brief and the roadmap to distinguish the delivered SVG-based interaction from the 16 licensed photographs and technical coverage specification that remain owner-asset-dependent. No source code or behavior changed in this follow-up; no new framework lesson is proposed.

## Closeout continuation — section links and shared limiter

The rendered Preview exposed a router edge case in hero CTAs: fragment-only section links were parsed as application routes. A shared helper now intercepts those links, scrolls to the target, leaves `#/...` routes alone, and respects reduced motion. Home and both product hero implementations use it. Browser checks on the protected Preview confirmed that the two affected CTAs scroll without changing the route; regression coverage includes route hashes and missing targets.

The quote API gained a server-side adapter contract for a shared Supabase rate limiter, restricted to the verified QA project and fail-closed in Production or when configuration/network access is unavailable. It sends only a salted HMAC of the client address to the limiter. Local tests pass, but the QA database migration was rejected by automatic approval review because explicit authorization for the persistent schema and role grants was missing. No schema change or workaround was made. Do not configure live quote delivery until privacy/DPA gates and the QA limiter are approved and verified.

Evidence for this continuation: 160/160 tests, lint, TypeScript/Vite build, and diff check passed. The Preview for `d4a2b99` was READY and SSO protected. Production remains unchanged. No general framework lesson is proposed; the SPA anchor issue and approval boundary are project-specific.

The owner later approved the isolated QA shared limiter migration. The first DB function test caught a schema qualification error on PostgreSQL's special `LEAST` expression; the failed transaction left no test row. A narrow corrective migration fixed the function. The final synthetic QA exercise allowed requests 1–4, rejected request 5, rejected a malformed key, and removed the synthetic hash. Post-checks confirmed zero stored rows, `SECURITY INVOKER`, grants only to `service_role`, and no table read/RPC execute privilege for `anon` or `authenticated`. Supabase CLI is unavailable; local migration files mirror the exact versions recorded by Supabase. No Production change or email transmission occurred. This error is a project-specific SQL compatibility detail, not a proposed framework rule.

## Final focused review — 2026-12-15

Reduced motion still allowed Home card imagery to scale on hover/focus; the final media rule now removes that transform. Quote service buttons now expose selection through `aria-pressed`. Two regression checks were added; 170 tests, lint, build and diff check passed. Brevo support provided account contract and transfer information for legal review, with no acceptance export available. No key or external message was used. No new framework rule is proposed.
