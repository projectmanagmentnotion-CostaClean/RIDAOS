# CMS local revision recovery — 2026-12-20

## Change

Added a bounded history of 20 saved revisions per CMS document to the browser-local repository. A revision can be restored as a new version, preserving a return path. The current content reset returns to repository defaults; resetting the whole local studio clears both overrides and revisions. Existing v1 local overrides are read during migration to the v2 state shape.

## Verification

- Added a test for per-document history bounds and sibling isolation.
- `npm test`: 202/202 passed.
- TypeScript/Vite build passed after follow-up fixes; lint and diff check passed.

## Learning and boundary

Browser-local history improves recovery but is not shared, authenticated, durable server history, or an audit trail. Keep the UI disclosure explicit and do not infer publication readiness from local restore behavior.
