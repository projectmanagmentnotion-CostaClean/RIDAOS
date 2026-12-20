# Control Center home scope — 2026-12-20

## Change

The administrative root route previously opened a production/dispatch operations demo. Phase 13 has a different approved scope: ecommerce, customer area and Web Control Center. The root route now gives an honest status view of those areas. The existing operations sample remains available under its own route so its behavior is preserved and not confused with Ridaos store administration.

## Verification

- 201/201 tests passed; lint, TypeScript/Vite build and diff check passed.
- Protected Preview deployment completed with HTTP 200 and Vercel authentication enabled.
- Authenticated browser review at desktop and 390 px mobile showed no horizontal overflow.
- `/admin/operations` still loaded the previous operations sample and explicitly disclosed its local demo data.

## Learning

When a project scope changes, keep legacy modules intact until dependency review, but remove them from the new primary journey and label their sample behavior clearly. Dashboard summaries should state integration readiness rather than present local fixture values as live business KPIs.

## Boundaries

No shared account, CMS or ecommerce data was connected. No credentials or customer data were used. DTI QA remains separate.
