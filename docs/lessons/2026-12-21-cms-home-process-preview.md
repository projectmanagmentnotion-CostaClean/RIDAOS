# Retrospective — Phase 13C Home process preview

## What changed

The current compact Home's inline process heading now reads its eyebrow and title from the existing browser-local CMS draft. The process steps continue to use application-owned content, and the zone points to the mounted Home page.

## Evidence

The route-to-component audit confirmed `Home` does not mount the legacy `ProcessSection`; the corrected active Home block now consumes the draft. Corrected-source verification passed 215/215 tests, lint, TypeScript/Vite build and `git diff --check`. The source change awaits deployment to protected Preview; no remote service or Production setting changed.

## Learning

No framework-wide lesson is proposed. A zone should expose the same editorial scope to the editor and public preview, while keeping unrelated behavioral content application-owned.

## Follow-up

Verify a draft title edit on the mounted Home without overwriting existing owner drafts. Keep browser-local drafts distinct from shared CMS publication and DDF 1.1.0 until reviewed.
