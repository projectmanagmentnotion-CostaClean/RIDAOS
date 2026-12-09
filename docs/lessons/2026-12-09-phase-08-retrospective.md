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

Keep the branch Preview SSO-protected. The next safe QA step is digest-verified preservation of the existing CORS origin list, followed by a read-only preflight and isolated synthetic flow through an authorized function-invocation path. Complete legal, email privacy/sender, and original-photo approvals before publication. Keep the framework at the project's adopted 1.1.0; no master framework changes are proposed.
