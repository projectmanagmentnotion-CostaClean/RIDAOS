# Retrospective — Phase 13C product CMS zone scoping

## What changed

Product detail CMS zones now show only the editorial fields that belong to the selected section. Updates merge back into the existing category documents and preserve unrelated fields. Overlapping zone registrations were corrected so product sections resolve to the product experience document.

## Evidence

The prior Chrome observation of `PRODUCT_HERO` showed the editor rendering the full content record for all product families. The change passed 217/217 tests, lint, TypeScript/Vite build and `git diff --check`. Browser access to the local rebuilt preview failed, so runtime rendering of the corrected editor remains to be verified in the protected Preview. No remote configuration or Production state changed.

## Learning

A shared content document can still present a section-specific editor. Verify both zone-to-document precedence and field projection; a passing pure resolver test alone does not demonstrate a usable editor surface.

## Follow-up

Deploy the committed source to the existing protected Preview using the reviewed direct archive flow, then verify a product section’s field list and a browser-local draft render without saving a persistent user change. Keep general QA, shared persistence, security roles and full release gates separate.
