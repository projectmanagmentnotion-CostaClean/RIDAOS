# Retrospective — Phase 13C Home trust preview

## What changed

An initial preview helper targeted `TrustSection`, but the current compact Home does not mount that legacy component. Its helper and zone registration were removed, and no trust proof or customer claims were created.

## Evidence

The earlier pure resolver tests and deployment did not establish that the component was mounted in the current Home. Runtime audit found it was not. The correction removes the unused code and CMS zone; corrected-source verification passed 215/215 tests, lint, TypeScript/Vite build and diff check. No remote service or Production setting changed.

## Learning

No framework-wide lesson is proposed. Content that can be interpreted as customer proof or a certification needs an approved source, and runtime verification must follow the actual route tree.

## Follow-up

Keep this inactive section out of the CMS until it is restored to the compact Home under an explicit design decision.
