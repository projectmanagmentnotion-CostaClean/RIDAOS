# Retrospective — Catalog asset-path integrity

**Phase:** Cinematic visual integration
**Date:** 2026-12-10
**Result:** broken catalog image references were replaced with available, clearly disclosed visual assets; a regression test now checks the manifest paths.

## Context

Continued the Ridaos visual implementation independently of the open legal, email-provider and original-photography decisions.

## Problem and cause

The catalog family and category manifests still pointed to planned future `/assets/cinematic/` and `/assets/previews/` paths. Those files were absent from the local `public/` tree, so the rendered catalog had empty image panels. The manifests had no regression check that their local asset paths resolved.

## Resolution and evidence

- Repointed DTI, vehicle lettering, textile, stickers and vinyl to existing editorial concepts that match those categories. Added a shared paper-goods concept for cards and flyers. Every concept has a visible disclosure and an accessible description; cards/flyers are clearly identified as provisional mockups.
- Saved `public/assets/editorial/print/paper-goods-concept-r01.jpg` at 1536 × 1024 and 134,549 bytes. The built-in ImageGen prompt and asset provenance are recorded in `docs/ridaos-cinematic-commerce/asset-requirements.md`.
- Added a local Node test that checks every image path declared by the two catalog manifests against a real file under `public/`.
- `npm test`: 161/161 pass; `npm run lint`, `npm run build` (TypeScript + Vite), focused asset test (1/1) and `git diff --check` pass. Local Preview on the pushed branch is still required to verify the rendered change.
- No user data, credentials, DTI/QA state, email, payments, or Production were touched. `RC_STATUS=NOT_READY`; the concept art does not replace rights-cleared original product or vehicle photography.

## Applicability and framework learning

The asset resolver test is intentionally scoped to the Ridaos catalog manifests. No general framework change is proposed; Digital Development Framework 1.1.0 remains unchanged. Keep image-path existence checks alongside other route-level manifest tests when a project has hand-authored local asset maps.
