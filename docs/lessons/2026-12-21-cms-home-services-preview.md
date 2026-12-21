# Retrospective — Phase 13C Home services preview

## What changed

The Home services section now reads bounded editorial copy from the existing browser-local CMS draft. The content editor can change collection and service labels while application-owned routes, actions, purchase modes and visuals stay fixed.

## Evidence

The full project suite passed 211/211; lint, TypeScript/Vite build and `git diff --check` passed. The build transformed 1,949 modules. No remote service or Production setting was changed. Rendered-browser verification remains pending because the integrated browser still requires Vercel authentication.

## Learning

No framework-wide lesson is proposed. When a CMS document contains editorial and commercial data together, the public consumer should merge only an explicit copy allowlist so draft text cannot change navigation or purchase behavior.

## Follow-up

Verify the zone in the protected Preview after authenticated browser access is available. Keep local draft behavior distinct from shared CMS publication and DDF 1.1.0 until reviewed.
