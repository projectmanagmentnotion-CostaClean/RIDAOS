# Retrospective — Phase 13C product CMS zone scoping

## What changed

Product detail CMS zones now show only the editorial fields that belong to the selected section. Updates merge back into the existing category documents and preserve unrelated fields. Overlapping zone registrations were corrected so product sections resolve to the product experience document.

## Evidence

The prior Chrome observation of `PRODUCT_HERO` showed the editor rendering the full content record for all product families. The change passed 217/217 tests, lint, TypeScript/Vite build and `git diff --check`. Protected Preview `dpl_EwvUikB3WHJYeR3vYHKLrevrd17Q` was deployed from local source commit `a76ba13`. Its anonymous URL redirected to SSO. Authenticated Chrome confirmed the FAQ zone showed only FAQ titles and the hero zone only hero copy/stickers across product families; no console errors or horizontal overflow appeared at 512×925. No draft was edited and no remote configuration or Production state changed.

## Learning

A shared content document can still present a section-specific editor. Verify both zone-to-document precedence and field projection; a passing pure resolver test alone does not demonstrate a usable editor surface.

## Follow-up

For any future draft-render check, use a fresh isolated browser profile and verify the corresponding storefront result. Keep general QA, shared persistence, security roles and full release gates separate.

## Draft-preview round-trip

- Evidence from the protected Preview on 2026-12-21: the browser-local CMS repository wrote schema version 2 while the separate CMS preview reader rejected every version except 1. The admin editor therefore showed a saved local change that the storefront preview silently ignored.
- The reader now accepts versions 1 and 2, filters to the known source-path allowlist, and has focused regression tests. Final live round-trip verification is pending the Preview deployment. A future draft QA must confirm both persisted storage and the storefront-rendered result before treating “saved” as preview-ready.

## CMS backup import hardening

- Local backup import now caps files at 5 MB, validates snapshot and record dates, rejects duplicate document paths and limits snapshots to 200 records. Unknown document paths now reject the whole import instead of being silently dropped before replacing the browser-local override set.
- Product specification values remain catalog-derived and outside the editorial document. This prevents a content draft from changing purchase mode, pricing mode, upload requirements or technical review state.
- Verification: 220/220 tests PASS, lint PASS, TypeScript/Vite build PASS, `git diff --check` PASS. No persistent Preview deployment or remote service was changed for this local validation fix.
- Reusable lesson: import validation should fail before replacing state; silently filtering unrecognized records can turn a syntactically valid backup into an incomplete restore.

## Web Control Center mobile navigation

- The mobile panel trigger now names the whole panel accurately, closes the expanded inline navigation on Escape, and returns keyboard focus to its trigger. The sidebar remains in normal document flow on mobile, so it does not introduce a modal focus trap or block the page.
- Verification: 221/221 tests PASS, lint PASS, TypeScript/Vite build PASS, and `git diff --check` PASS. Protected Preview `dpl_3fwUWRmvq7bALzhRgjuNCr2sRn29` is READY at `https://ridaos-g5ebh4rxh-projectmanagmentnotion-costacleans-projects.vercel.app`, with Vercel Authentication and `productionUrl=null`. At 390×844, browser QA confirmed the menu opens, Escape closes it and restores focus to the trigger, and the document has no horizontal overflow. The viewport was restored after the check.
