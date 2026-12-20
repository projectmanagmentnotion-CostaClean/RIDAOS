# Retrospective — Phase 13B CMS density

## What changed

The CMS zone index now pages through eight entries at a time, announces the current range, and keeps advanced JSON behind a native disclosure. The read-only route map no longer appears as an editable content document, so the first selected zone opens its actual content document. Browser-local save and preview behavior is unchanged.

## Evidence

Focused pagination tests cover page boundaries and clamping after filters reduce the result count; a boundary test confirms the site map is excluded from editable documents. The complete suite passed 197/197; lint and the TypeScript/Vite build passed. The previous Preview browser review showed the 115-field map being rendered; the updated protected Preview is awaiting the focused post-fix verification. No remote service or Production setting changed.

## Learning

Long configuration indexes can stay searchable without presenting every row at once. A small fixed page size is sufficient for the current local fixture and avoids adding virtualization or another dependency. Clamp the active page when filtered results shrink so the list cannot appear empty while results exist.

## Follow-up

No framework-wide lesson is proposed. Shared CMS persistence and permissions remain gated on a separately authorized QA project and approved data scope. Keep the project's DDF adoption at 1.1.0 until a deliberate review.
