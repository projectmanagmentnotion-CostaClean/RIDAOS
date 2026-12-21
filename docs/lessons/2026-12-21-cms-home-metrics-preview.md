# Retrospective — Phase 13C Home metrics preview

## What changed

Home metrics now read draft labels and notes through the existing local CMS preview. Their values remain owned by the application, so copy editing cannot change price or factual numbers.

## Evidence

The full project suite passed 214/214; lint, TypeScript/Vite build and `git diff --check` passed. The source commit `2f0dec7` was deployed to the existing protected Preview (`dpl_AA3bqhVvCoVaBUpE4m2dT5A9gSXQ`), and authenticated `vercel curl` returned the compiled app shell. No remote service or Production setting changed. Rendered-browser review remains pending.

## Learning

No framework-wide lesson is proposed. CMS preview projections should allowlist fields individually when a content object mixes editorial copy with prices or other commercial facts.

## Follow-up

Deploy only to the existing protected Preview after committing, then verify the Home summary with authenticated browser access. Keep local draft behavior distinct from shared CMS publication and DDF 1.1.0 until reviewed.
