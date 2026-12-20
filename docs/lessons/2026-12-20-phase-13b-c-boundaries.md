# Retrospective — Phase 13B and CMS boundary

## What changed

The admin navigation now groups current sample routes and identifies unfinished sections without turning them into dead links. CMS copy now distinguishes browser-local saved drafts from server storage, actual approvals and publication.

## Evidence

Added regression checks for route-safe navigation and CMS demo disclosures. The final project test, lint, type/build and diff-check results belong in the Phase 13B/13C checkpoint after they complete against the final changes.

## Learning

“Local” alone can be ambiguous when an editor persists to browser storage. State the storage boundary and the effect of preview actions directly: browser-local draft, no server sync, no published website. Approval-shaped UI also needs a visible sample disclaimer so it cannot be mistaken for an actual decision.

## Follow-up

No framework-wide lesson is proposed from this change. Preserve the project's pinned DDF version until project owners review newer framework releases. Keep legacy screens until their dependencies and security boundaries are mapped.
