# Retrospective — Phase 13C Home foundation preview

## What changed

An initial preview helper targeted `FoundationSection`, but the current compact Home does not mount that legacy component. The helper and zone registration were removed; routes and current Home structure remain unchanged.

## Evidence

The earlier resolver tests/build and archive deployment succeeded, but did not prove the helper was mounted on the current Home. A rendered runtime audit found that it was not. The follow-up removes the inactive code and CMS mapping; corrected-source verification passed 215/215 tests, lint, TypeScript/Vite build and diff check. No remote service or Production setting changed.

## Learning

No framework-wide lesson is proposed. When a draft can edit link labels, consumers should match labels to known route keys, and runtime verification must confirm the consuming component is mounted.

## Follow-up

Keep the inactive foundation zone out of the CMS until the product owner chooses to restore it within the compact Home design.
