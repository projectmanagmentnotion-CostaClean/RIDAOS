# Retrospective — Phase 13C Home metrics preview

## What changed

Home metrics now read draft labels and notes through the existing local CMS preview. Their values remain owned by the application, so copy editing cannot change price or factual numbers.

## Evidence

The full project suite passed 214/214; lint, TypeScript/Vite build and `git diff --check` passed. No remote service or Production setting changed. This follow-up has not been deployed or visually reviewed in browser yet.

## Learning

No framework-wide lesson is proposed. CMS preview projections should allowlist fields individually when a content object mixes editorial copy with prices or other commercial facts.

## Follow-up

Deploy only to the existing protected Preview after committing, then verify the Home summary with authenticated browser access. Keep local draft behavior distinct from shared CMS publication and DDF 1.1.0 until reviewed.
