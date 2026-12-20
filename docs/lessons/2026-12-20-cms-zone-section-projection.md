# CMS zone section projection — 2026-12-20

## Change

Home exposes seven editable zones backed by one content source document. Editing the full document in every zone made the visual editor appear to duplicate the complete Home form. Added an explicit zone-to-payload-key map, a projection for the visual form, and a merge that keeps sibling sections intact. The advanced JSON path remains document-wide.

## Evidence

- Added tests for projection, sibling preservation and fallback behavior.
- `npm test`: 199/199 passed.
- `npm run lint`: passed.
- `npm run build`: TypeScript and Vite build passed.
- `git diff --check`: passed.

## Learning

When multiple CMS zones map to one source file, the UI needs an explicit section mapping; replacing the document with a zone payload would silently drop sibling content. Keep this rule local to the CMS model rather than inferring it from field labels.

## Scope

Local browser draft only. This does not provide shared persistence, authentication, revision history, or publication. No credentials or customer data are involved.
